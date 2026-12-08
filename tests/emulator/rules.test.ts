import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";
import { readFileSync } from "node:fs";
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { deleteDoc, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

let env: RulesTestEnvironment;
const set = { exId: "leg-press", date: "2026-12-08", month: "2026-12", kg: 100, reps: 10 };
const boardRow = (uid: string, kg = 100) => ({ uid, nickname: "Vector", exId: "leg-press", period: "all", kg, achievedAt: "2026-12-08" });

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-gymmate",
    firestore: { rules: readFileSync("firestore.rules", "utf8"), host: "127.0.0.1", port: 8080 },
  });
});
beforeEach(() => env.clearFirestore());
afterAll(() => env.cleanup());

const as = (uid: string) => env.authenticatedContext(uid).firestore();
const anon = () => env.unauthenticatedContext().firestore();

describe("AC-21 set tạ chỉ chủ tài khoản đọc/ghi", () => {
  it("chủ ghi và đọc được set của mình", async () => {
    await assertSucceeds(setDoc(doc(as("alice"), "users/alice/sets/s1"), set));
    await assertSucceeds(getDoc(doc(as("alice"), "users/alice/sets/s1")));
  });
  it("người khác không đọc, sửa, xoá được", async () => {
    await env.withSecurityRulesDisabled((c) => setDoc(doc(c.firestore(), "users/alice/sets/s1"), set));
    await assertFails(getDoc(doc(as("bob"), "users/alice/sets/s1")));
    await assertFails(setDoc(doc(as("bob"), "users/alice/sets/s2"), set));
    await assertFails(deleteDoc(doc(as("bob"), "users/alice/sets/s1")));
    await assertFails(getDoc(doc(anon(), "users/alice/sets/s1")));
  });
  it("AC-22 chặn số liệu sai", async () => {
    const db = as("alice");
    await assertFails(setDoc(doc(db, "users/alice/sets/x"), { ...set, kg: 501 }));
    await assertFails(setDoc(doc(db, "users/alice/sets/x"), { ...set, reps: 0 }));
    await assertFails(setDoc(doc(db, "users/alice/sets/x"), { ...set, reps: 2.5 }));
    await assertFails(setDoc(doc(db, "users/alice/sets/x"), { ...set, month: "2026-11" }));
    await assertFails(setDoc(doc(db, "users/alice/sets/x"), { ...set, hacked: true }));
  });
});

describe("hồ sơ và biệt danh", () => {
  it("hồ sơ chỉ chủ đọc/ghi, biệt danh 2–24 ký tự", async () => {
    await assertSucceeds(setDoc(doc(as("alice"), "users/alice"), { nickname: "Vector", showOnBoard: true }));
    await assertFails(getDoc(doc(as("bob"), "users/alice")));
    await assertFails(setDoc(doc(as("alice"), "users/alice"), { nickname: "V", showOnBoard: true }));
  });
  it("AC-10 giữ chỗ biệt danh: không ai chiếm được biệt danh của người khác", async () => {
    await assertSucceeds(setDoc(doc(as("alice"), "nicknames/vector"), { uid: "alice" }));
    await assertFails(setDoc(doc(as("bob"), "nicknames/vector"), { uid: "bob" }));
    await assertFails(deleteDoc(doc(as("bob"), "nicknames/vector")));
    await assertFails(setDoc(doc(as("bob"), "nicknames/Bob"), { uid: "bob" })); // phải viết thường
    await assertSucceeds(getDoc(doc(anon(), "nicknames/vector")));
  });
});

describe("bảng xếp hạng", () => {
  it("AC-20 khách xem được bảng", async () => {
    await env.withSecurityRulesDisabled((c) => setDoc(doc(c.firestore(), "board/all_leg-press_alice"), boardRow("alice")));
    await assertSucceeds(getDoc(doc(anon(), "board/all_leg-press_alice")));
  });
  it("chỉ ghi dòng của chính mình, đúng id và đúng 6 bài", async () => {
    await assertSucceeds(setDoc(doc(as("alice"), "board/all_leg-press_alice"), boardRow("alice")));
    await assertFails(setDoc(doc(as("bob"), "board/all_leg-press_alice"), boardRow("alice")));
    await assertFails(setDoc(doc(as("bob"), "board/all_leg-press_bob2"), boardRow("bob")));
    await assertFails(setDoc(doc(as("alice"), "board/all_bench_alice"), { ...boardRow("alice"), exId: "bench" }));
    await assertFails(updateDoc(doc(as("bob"), "board/all_leg-press_alice"), { kg: 1 }));
    await assertFails(deleteDoc(doc(as("bob"), "board/all_leg-press_alice")));
    await assertSucceeds(deleteDoc(doc(as("alice"), "board/all_leg-press_alice")));
  });
  it("bảng tháng dùng period YYYY-MM", async () => {
    await assertSucceeds(setDoc(doc(as("alice"), "board/2026-12_leg-press_alice"), { ...boardRow("alice"), period: "2026-12" }));
    await assertFails(setDoc(doc(as("alice"), "board/dec_leg-press_alice"), { ...boardRow("alice"), period: "dec" }));
  });
});
