import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getAuth as getAdminAuth } from "firebase-admin/auth";
import { getFirestore as getAdminFirestore } from "firebase-admin/firestore";
import { getMessaging as getAdminMessaging } from "firebase-admin/messaging";
import fs from "fs";
import path from "path";

let ready = false;

export function initFirebase(): boolean {
  if (getApps().length > 0) {
    ready = true;
    return true;
  }

  const credPath =
    process.env.GOOGLE_APPLICATION_CREDENTIALS ||
    path.resolve(process.cwd(), "service-account.json");

  if (!fs.existsSync(credPath)) {
    console.warn(`[Firebase] service-account.json bulunamadı (${credPath}).`);
    ready = false;
    return false;
  }

  const serviceAccount = JSON.parse(fs.readFileSync(credPath, "utf8"));
  initializeApp({
    credential: cert(serviceAccount),
  });
  ready = true;
  console.log("[Firebase] Admin SDK başarıyla başlatıldı.");
  return true;
}

export function isFirebaseReady(): boolean {
  return ready;
}

export function getAuth() {
  return getAdminAuth();
}

export function getFirestore() {
  return getAdminFirestore();
}

export function getMessaging() {
  return getAdminMessaging();
}
