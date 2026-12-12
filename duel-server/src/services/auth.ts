import { ServerError } from "colyseus";
import { getAuth, isFirebaseReady } from "./firebase.js";

export interface VerifiedUser {
  uid: string;
  displayName: string;
  email?: string;
}

export interface AuthOptions {
  token?: string;
  displayName?: string;
  devUid?: string;
}

export async function verifyClientAuth(options: AuthOptions): Promise<VerifiedUser> {
  const token = options?.token?.trim();

  if (process.env.NODE_ENV === "test" && process.env.ALLOW_TEST_AUTH === "1" && token?.startsWith("test_uid:")) {
    const parts = token.split(":");
    const uid = parts[1] || "test_user";
    const displayName = parts[2] || options?.displayName?.trim() || `TestUser_${uid}`;
    return {
      uid,
      displayName,
    };
  }

  if (isFirebaseReady()) {
    if (!token) {
      throw new ServerError(401, "Firebase auth token gerekli.");
    }
    try {
      const decoded = await getAuth().verifyIdToken(token);
      return {
        uid: decoded.uid,
        displayName:
          options.displayName?.trim() ||
          decoded.name ||
          decoded.email?.split("@")[0] ||
          "Oyuncu",
        email: decoded.email,
      };
    } catch {
      throw new ServerError(401, "Geçersiz veya süresi dolmuş Firebase token.");
    }
  }

  if (process.env.ALLOW_DEV_AUTH === "true" && options?.devUid) {
    return {
      uid: options.devUid,
      displayName: options.displayName?.trim() || `Dev-${options.devUid.slice(0, 6)}`,
    };
  }

  throw new ServerError(503, "Sunucu Firebase kimlik doğrulaması hazır değil.");
}
