import { initializeApp, type FirebaseApp } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore";

/**
 * Cấu hình web Firebase (công khai, không phải bí mật) đọc từ biến môi trường build:
 * VITE_FB_API_KEY, VITE_FB_AUTH_DOMAIN, VITE_FB_PROJECT_ID, VITE_FB_APP_ID.
 * VITE_EMULATOR=1 → dùng bộ giả lập Firebase trên máy (test, e2e).
 */
const env = import.meta.env;
const emulator = env.VITE_EMULATOR === "1";

const config = emulator
  ? { apiKey: "demo-key", authDomain: "demo-gymmate.firebaseapp.com", projectId: "demo-gymmate", appId: "demo" }
  : {
      apiKey: env.VITE_FB_API_KEY as string | undefined,
      authDomain: env.VITE_FB_AUTH_DOMAIN as string | undefined,
      projectId: env.VITE_FB_PROJECT_ID as string | undefined,
      appId: env.VITE_FB_APP_ID as string | undefined,
    };

/** Chưa có cấu hình → các tính năng cần máy chủ báo "chưa nối máy chủ" thay vì hỏng. */
export const backendReady = !!(config.apiKey && config.projectId && config.authDomain);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

function init() {
  if (app || !backendReady) return;
  app = initializeApp(config as Required<typeof config>);
  auth = getAuth(app);
  db = getFirestore(app);
  if (emulator) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
  }
}

export function fb(): { auth: Auth; db: Firestore } {
  init();
  if (!auth || !db) throw new Error("BACKEND_NOT_CONFIGURED");
  return { auth, db };
}
