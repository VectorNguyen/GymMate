import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "firebase/auth";
import { backendReady } from "./firebase";
import { getProfile, signInGoogle, watchUser, type Profile } from "./api";

/** Phiên đăng nhập: người dùng Google + hồ sơ (biệt danh, hiện trên bảng, lịch đã lưu). */
interface Session {
  configured: boolean;
  ready: boolean; // đã biết đăng nhập hay chưa
  user: User | null;
  profile: Profile | null;
  setProfile: (p: Profile | null) => void;
  signIn: () => Promise<{ user: User; profile: Profile | null }>;
  reloadProfile: () => Promise<void>;
}

const S = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!backendReady);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    if (!backendReady) return;
    return watchUser(async (u) => {
      setUser(u);
      setProfile(u ? await getProfile(u.uid).catch(() => null) : null);
      setReady(true);
    });
  }, []);

  const signIn = useCallback(async () => {
    const u = await signInGoogle();
    const p = await getProfile(u.uid).catch(() => null);
    setUser(u);
    setProfile(p);
    return { user: u, profile: p };
  }, []);

  const reloadProfile = useCallback(async () => {
    if (user) setProfile(await getProfile(user.uid));
  }, [user]);

  return (
    <S.Provider value={{ configured: backendReady, ready, user, profile, setProfile, signIn, reloadProfile }}>
      {children}
    </S.Provider>
  );
}

export function useSession(): Session {
  const v = useContext(S);
  if (!v) throw new Error("useSession outside SessionProvider");
  return v;
}

/** Theo dõi trạng thái mạng của trình duyệt (AC-13). */
export function useOnline(): boolean {
  const [on, setOn] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));
  useEffect(() => {
    const up = () => setOn(true);
    const down = () => setOn(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);
  return on;
}
