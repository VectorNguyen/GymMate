import {
  GoogleAuthProvider, deleteUser, onAuthStateChanged, reauthenticateWithPopup, signInWithPopup, signOut, type User,
} from "firebase/auth";
import {
  collection, deleteDoc, doc, getCountFromServer, getDoc, getDocs, limit, orderBy, query, runTransaction,
  serverTimestamp, setDoc, where, writeBatch, type Firestore,
} from "firebase/firestore";
import { fb } from "./firebase";
import {
  BOARD_EXERCISES, best, cleanNickname, isBoardExercise, nicknameKey, type BoardEntry, type SetRec,
} from "../lib/pr";

/** Lỗi mạng / hết giờ: không bao giờ báo "đã lưu" khi chưa lưu (spec §7, AC-13). */
export class OfflineError extends Error {
  constructor() { super("OFFLINE"); }
}
export class NicknameTakenError extends Error {
  constructor() { super("NICKNAME_TAKEN"); }
}

const TIMEOUT = 12000;
async function online<T>(p: Promise<T>): Promise<T> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) throw new OfflineError();
  let t: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([p, new Promise<never>((_, rej) => { t = setTimeout(() => rej(new OfflineError()), TIMEOUT); })]);
  } finally {
    clearTimeout(t);
  }
}

// ── Đăng nhập ──
export interface Profile { nickname: string; showOnBoard: boolean; plan?: string }

export function watchUser(cb: (u: User | null) => void): () => void {
  return onAuthStateChanged(fb().auth, cb);
}
export async function signInGoogle(): Promise<User> {
  const res = await signInWithPopup(fb().auth, new GoogleAuthProvider());
  return res.user;
}
export const logOut = () => signOut(fb().auth);

export async function getProfile(uid: string): Promise<Profile | null> {
  const snap = await online(getDoc(doc(fb().db, "users", uid)));
  return snap.exists() ? (snap.data() as Profile) : null;
}

/**
 * Đặt / đổi biệt danh, không trùng (AC-10). Giữ chỗ biệt danh mới bằng transaction,
 * rồi cập nhật tên trên các dòng bảng xếp hạng của mình.
 */
export async function saveProfile(uid: string, nickname: string, showOnBoard: boolean): Promise<void> {
  const { db } = fb();
  const nick = cleanNickname(nickname);
  const key = nicknameKey(nick);
  await online(runTransaction(db, async (tx) => {
    const userRef = doc(db, "users", uid);
    const cur = await tx.get(userRef);
    const oldKey = cur.exists() ? nicknameKey((cur.data() as Profile).nickname) : null;
    const nickRef = doc(db, "nicknames", key);
    if (oldKey !== key) {
      const taken = await tx.get(nickRef);
      if (taken.exists() && taken.data().uid !== uid) throw new NicknameTakenError();
      tx.set(nickRef, { uid });
      if (oldKey) tx.delete(doc(db, "nicknames", oldKey));
    }
    const data: Record<string, unknown> = { nickname: nick, showOnBoard, updatedAt: serverTimestamp() };
    if (cur.exists() && (cur.data() as Profile).plan) data.plan = (cur.data() as Profile).plan;
    tx.set(userRef, data);
  }));
  if (showOnBoard) await refreshAllBoard(uid, nick);
  else await clearBoard(uid);
}

export async function savePlan(uid: string, plan: string, profile: Profile): Promise<void> {
  await online(setDoc(doc(fb().db, "users", uid), {
    nickname: profile.nickname, showOnBoard: profile.showOnBoard, plan, updatedAt: serverTimestamp(),
  }));
}

// ── Set tạ ──
const setsCol = (db: Firestore, uid: string) => collection(db, "users", uid, "sets");

/** Ghi / sửa một set. id do máy tạo (UUID) → gửi lại không nhân đôi (AC-12). */
export async function saveSet(uid: string, s: SetRec, profile: Profile): Promise<void> {
  const { db } = fb();
  await online(setDoc(doc(setsCol(db, uid), s.id), {
    exId: s.exId, date: s.date, month: s.date.slice(0, 7), kg: s.kg, reps: s.reps, updatedAt: serverTimestamp(),
  }));
  if (isBoardExercise(s.exId) && profile.showOnBoard) await refreshBoard(uid, profile.nickname, s.exId, s.date.slice(0, 7));
}

export async function deleteSet(uid: string, s: SetRec, profile: Profile): Promise<void> {
  const { db } = fb();
  await online(deleteDoc(doc(setsCol(db, uid), s.id)));
  if (isBoardExercise(s.exId) && profile.showOnBoard) await refreshBoard(uid, profile.nickname, s.exId, s.date.slice(0, 7));
}

function toRec(id: string, d: Record<string, unknown>): SetRec {
  return { id, exId: d.exId as string, date: d.date as string, kg: d.kg as number, reps: d.reps as number };
}

/** Toàn bộ set của mình (nhật ký). */
export async function mySets(uid: string): Promise<SetRec[]> {
  const snap = await online(getDocs(query(setsCol(fb().db, uid), orderBy("date", "desc"), limit(2000))));
  return snap.docs.map((d) => toRec(d.id, d.data()));
}

/** Set của một bài, mới nhất trước. */
export async function setsFor(uid: string, exId: string): Promise<SetRec[]> {
  const snap = await online(getDocs(query(setsCol(fb().db, uid), where("exId", "==", exId), orderBy("date", "desc"), limit(200))));
  return snap.docs.map((d) => toRec(d.id, d.data()));
}

// ── Bảng xếp hạng (tính ở máy người dùng, vì gói Firebase miễn phí không có Cloud Functions) ──
const boardId = (period: string, exId: string, uid: string) => `${period}_${exId}_${uid}`;

async function refreshBoard(uid: string, nickname: string, exId: string, month: string) {
  const { db } = fb();
  const all = await setsFor(uid, exId);
  const batch = writeBatch(db);
  for (const [period, rows] of [["all", all], [month, all.filter((s) => s.date.startsWith(month))]] as const) {
    const b = best(rows);
    const ref = doc(db, "board", boardId(period, exId, uid));
    if (b) batch.set(ref, { uid, nickname, exId, period, kg: b.kg, achievedAt: b.achievedAt });
    else batch.delete(ref);
  }
  await online(batch.commit());
}

async function refreshAllBoard(uid: string, nickname: string) {
  const sets = await mySets(uid);
  const { db } = fb();
  const batch = writeBatch(db);
  for (const exId of BOARD_EXERCISES) {
    const rows = sets.filter((s) => s.exId === exId);
    const months = new Set(rows.map((s) => s.date.slice(0, 7)));
    const periods: [string, SetRec[]][] = [["all", rows], ...[...months].map((m): [string, SetRec[]] => [m, rows.filter((s) => s.date.startsWith(m))])];
    for (const [period, r] of periods) {
      const b = best(r);
      if (b) batch.set(doc(db, "board", boardId(period, exId, uid)), { uid, nickname, exId, period, kg: b.kg, achievedAt: b.achievedAt });
    }
  }
  await online(batch.commit());
}

async function clearBoard(uid: string) {
  const { db } = fb();
  const snap = await online(getDocs(query(collection(db, "board"), where("uid", "==", uid))));
  const batch = writeBatch(db);
  snap.docs.forEach((d) => batch.delete(d.ref));
  await online(batch.commit());
}

/** Top 5 của một bài (AC-18). period = "all" hoặc "YYYY-MM". */
export async function topBoard(exId: string, period: string): Promise<BoardEntry[]> {
  const snap = await online(getDocs(query(
    collection(fb().db, "board"), where("exId", "==", exId), where("period", "==", period),
    orderBy("kg", "desc"), orderBy("achievedAt", "asc"), limit(5),
  )));
  return snap.docs.map((d) => d.data() as BoardEntry);
}

/** Hạng của mình (AC-26): số người nặng hơn + 1. */
export async function myRank(uid: string, exId: string, period: string): Promise<{ rank: number; kg: number } | null> {
  const { db } = fb();
  const mine = await online(getDoc(doc(db, "board", boardId(period, exId, uid))));
  if (!mine.exists()) return null;
  const kg = mine.data().kg as number;
  const ahead = await online(getCountFromServer(query(
    collection(db, "board"), where("exId", "==", exId), where("period", "==", period), where("kg", ">", kg),
  )));
  return { rank: ahead.data().count + 1, kg };
}

// ── Xoá tài khoản (AC-23) ──
export async function deleteAccount(user: User): Promise<void> {
  const { db } = fb();
  const uid = user.uid;
  const profile = await getProfile(uid);
  const sets = await online(getDocs(setsCol(db, uid)));
  const board = await online(getDocs(query(collection(db, "board"), where("uid", "==", uid))));
  const refs = [...sets.docs.map((d) => d.ref), ...board.docs.map((d) => d.ref)];
  for (let i = 0; i < refs.length; i += 400) {
    const batch = writeBatch(db);
    refs.slice(i, i + 400).forEach((r) => batch.delete(r));
    await online(batch.commit());
  }
  const last = writeBatch(db);
  if (profile) last.delete(doc(db, "nicknames", nicknameKey(profile.nickname)));
  last.delete(doc(db, "users", uid));
  await online(last.commit());
  try {
    await deleteUser(user);
  } catch {
    await reauthenticateWithPopup(user, new GoogleAuthProvider());
    await deleteUser(user);
  }
}
