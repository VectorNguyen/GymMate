import { useEffect, useRef } from "react";
import { savePlan } from "../data/api";
import { useSession } from "../data/session";
import { useApp } from "../state";

/**
 * Lưu lịch vào tài khoản (AC-24): đăng nhập xong thì nạp lịch đã lưu;
 * sau đó mỗi lần đổi lịch thì lưu lại (chờ 1,5 giây cho gộp các thay đổi liên tiếp).
 */
export default function PlanSync() {
  const { user, profile, setProfile } = useSession();
  const { planQuery, applyQuery } = useApp();
  const loadedFor = useRef<string | null>(null);

  // Nạp lịch đã lưu một lần cho mỗi tài khoản — trừ khi đang mở một link chia sẻ.
  useEffect(() => {
    if (!user || !profile || loadedFor.current === user.uid) return;
    loadedFor.current = user.uid;
    const openingShared = location.hash.includes("?d=") || location.hash.includes("&d=");
    if (profile.plan && !openingShared) applyQuery(profile.plan);
  }, [user, profile, applyQuery]);

  // Lưu khi lịch đổi.
  useEffect(() => {
    if (!user || !profile || loadedFor.current !== user.uid || profile.plan === planQuery) return;
    const t = window.setTimeout(() => {
      savePlan(user.uid, planQuery, profile)
        .then(() => setProfile({ ...profile, plan: planQuery }))
        .catch(() => { /* mất mạng: lần đổi sau sẽ lưu lại */ });
    }, 1500);
    return () => window.clearTimeout(t);
  }, [user, profile, planQuery, setProfile]);

  return null;
}
