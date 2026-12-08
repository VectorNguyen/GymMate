import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { GoogleAuthProvider, signInWithCredential, signOut } from "firebase/auth";
import { fb } from "../../src/data/firebase";
import {
  NicknameTakenError, deleteAccount, getProfile, myRank, mySets, saveProfile, saveSet, deleteSet, topBoard,
} from "../../src/data/api";

/** Đăng nhập Google giả trên bộ giả lập Auth. */
async function login(sub: string) {
  const { auth } = fb();
  await signOut(auth).catch(() => {});
  const cred = GoogleAuthProvider.credential(JSON.stringify({ sub, email: `${sub}@test.com`, email_verified: true }));
  return (await signInWithCredential(auth, cred)).user;
}

async function clearEmulator() {
  await fetch("http://127.0.0.1:8080/emulator/v1/projects/demo-gymmate/databases/(default)/documents", { method: "DELETE" });
  await fetch("http://127.0.0.1:9099/emulator/v1/projects/demo-gymmate/accounts", { method: "DELETE" });
}

const set = (id: string, kg: number, date = "2026-12-05", exId = "leg-press", reps = 10) => ({ id, exId, date, kg, reps });

beforeAll(() => { fb(); });
beforeEach(clearEmulator);

describe("luồng thật trên bộ giả lập Firebase", () => {
  it("AC-09/AC-10 đặt biệt danh, trùng thì bị từ chối", async () => {
    const a = await login("alice");
    await saveProfile(a.uid, "Vector", true);
    expect((await getProfile(a.uid))?.nickname).toBe("Vector");
    const b = await login("bob");
    await expect(saveProfile(b.uid, "vector", true)).rejects.toBeInstanceOf(NicknameTakenError);
    await saveProfile(b.uid, "Bob", true);
  });

  it("AC-11/AC-12/AC-17 ghi set → lên bảng; gửi lại cùng id không nhân đôi; xoá thì bảng tính lại", async () => {
    const a = await login("alice");
    await saveProfile(a.uid, "Alice", true);
    const p = { nickname: "Alice", showOnBoard: true };
    await saveSet(a.uid, set("s1", 100), p);
    await saveSet(a.uid, set("s1", 100), p);
    await saveSet(a.uid, set("s2", 120, "2026-12-06"), p);
    expect(await mySets(a.uid)).toHaveLength(2);
    expect((await topBoard("leg-press", "all"))[0]).toMatchObject({ nickname: "Alice", kg: 120 });
    await deleteSet(a.uid, set("s2", 120, "2026-12-06"), p);
    expect((await topBoard("leg-press", "all"))[0].kg).toBe(100);
    expect((await topBoard("leg-press", "2026-12"))[0].kg).toBe(100);
  });

  it("AC-18/AC-26 top 5 theo kg và hạng của tôi", async () => {
    for (const [i, kg] of [100, 140, 120, 90, 160, 130].entries()) {
      const u = await login(`u${i}`);
      await saveProfile(u.uid, `User ${i}`, true);
      await saveSet(u.uid, set(`x${i}`, kg), { nickname: `User ${i}`, showOnBoard: true });
    }
    const top = await topBoard("leg-press", "all");
    expect(top.map((r) => r.kg)).toEqual([160, 140, 130, 120, 100]);
    const me = await login("u3");
    expect(await myRank(me.uid, "leg-press", "all")).toEqual({ rank: 6, kg: 90 });
  });

  it("AC-19 tắt hiện trên bảng → biến mất; bật lại → hiện lại", async () => {
    const a = await login("alice");
    await saveProfile(a.uid, "Alice", true);
    await saveSet(a.uid, set("s1", 100), { nickname: "Alice", showOnBoard: true });
    await saveProfile(a.uid, "Alice", false);
    expect(await topBoard("leg-press", "all")).toHaveLength(0);
    await saveProfile(a.uid, "Alice", true);
    expect(await topBoard("leg-press", "all")).toHaveLength(1);
  });

  it("đổi biệt danh → bảng hiện tên mới, tên cũ được trả lại", async () => {
    const a = await login("alice");
    await saveProfile(a.uid, "Alice", true);
    await saveSet(a.uid, set("s1", 100), { nickname: "Alice", showOnBoard: true });
    await saveProfile(a.uid, "Alice Pro", true);
    expect((await topBoard("leg-press", "all"))[0].nickname).toBe("Alice Pro");
    const b = await login("bob");
    await saveProfile(b.uid, "alice", true);
  });

  it("AC-23 xoá tài khoản xoá hết set, hồ sơ, dòng trên bảng", async () => {
    const a = await login("alice");
    await saveProfile(a.uid, "Alice", true);
    await saveSet(a.uid, set("s1", 100), { nickname: "Alice", showOnBoard: true });
    await deleteAccount(a);
    expect(await topBoard("leg-press", "all")).toHaveLength(0);
    const b = await login("bob");
    await saveProfile(b.uid, "Alice", true); // biệt danh đã được trả lại
  });
});
