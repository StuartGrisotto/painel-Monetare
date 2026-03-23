import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { db } from "./firebaseAuth";
import { deriveFullNameFromEmail } from "./userProfile";

const USERS_COLLECTION = "users";
export const USER_PROFILE_OPTIONS = [
  { value: 1, label: "Admin" },
  { value: 2, label: "Gerente" },
  { value: 3, label: "Empreendimento" },
];
const VALID_PROFILE_VALUES = new Set(USER_PROFILE_OPTIONS.map((o) => o.value));

function normalizePerfil(value) {
  const parsed = Number(value);
  return VALID_PROFILE_VALUES.has(parsed) ? parsed : 3;
}

export function getPerfilLabel(value) {
  const normalized = normalizePerfil(value);
  return USER_PROFILE_OPTIONS.find((o) => o.value === normalized)?.label || "Empreendimento";
}

function normalizeProfile(raw) {
  const email = raw.email || "";
  const perfil = normalizePerfil(raw.perfil);

  return {
    uid: raw.uid || raw.id || "",
    fullName: deriveFullNameFromEmail(email),
    email,
    idBitrix: raw.ID_Bitrix || "",
    perfil,
    perfilLabel: getPerfilLabel(perfil),
  };
}

export function subscribeUsersCollection(onData, onError) {
  if (!db) {
    onData([]);
    return () => {};
  }

  return onSnapshot(
    collection(db, USERS_COLLECTION),
    (snapshot) => {
      const data = snapshot.docs.map((d) =>
        normalizeProfile({ id: d.id, ...d.data() })
      );
      onData(data);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export function subscribeCurrentUserRecord(uid, onData, onError) {
  if (!db || !uid) {
    onData(null);
    return () => {};
  }

  return onSnapshot(
    doc(db, USERS_COLLECTION, uid),
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      onData(normalizeProfile({ id: snapshot.id, ...snapshot.data() }));
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function ensureCurrentUserDocument(user) {
  if (!db || !user?.uid) return;

  const userRef = doc(db, USERS_COLLECTION, user.uid);
  const currentDoc = await getDoc(userRef);

  if (!currentDoc.exists()) {
    await setDoc(
      userRef,
      {
        email: user.email || "",
        perfil: 3,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return;
  }

  const currentData = currentDoc.data() || {};
  const payload = {
    updatedAt: serverTimestamp(),
  };

  if (!currentData.email && user.email) {
    payload.email = user.email;
  }

  if (!VALID_PROFILE_VALUES.has(Number(currentData.perfil))) {
    payload.perfil = 3;
  }

  await setDoc(userRef, payload, { merge: true });
}

export async function saveUserProfileRecord(profile) {
  if (!db || !profile?.uid) return;
  const perfil = normalizePerfil(profile.perfil);
  await setDoc(
    doc(db, USERS_COLLECTION, profile.uid),
    {
      email: profile.email || "",
      perfil,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
