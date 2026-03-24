import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { db, functionsClient } from "./firebaseAuth";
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
  return (
    USER_PROFILE_OPTIONS.find((o) => o.value === normalized)?.label ||
    "Empreendimento"
  );
}

function normalizeIdBitrix(value) {
  if (value == null || value === "") return null;
  const parsed = Number(value);
  if (!Number.isInteger(parsed)) return null;
  return parsed;
}

function normalizeProfile(raw) {
  const email = String(raw.email || "").trim();
  const perfil = normalizePerfil(raw.perfil);
  const rawBitrix =
    raw.ID_Bitrix ??
    raw.ID_bitrix ??
    raw.id_bitrix ??
    raw.idBitrix ??
    "";

  return {
    uid: raw.uid || raw.id || "",
    fullName: deriveFullNameFromEmail(email),
    email,
    idBitrix: normalizeIdBitrix(rawBitrix),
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

export async function getCurrentUserRecord(uid) {
  if (!db || !uid) return null;

  const snapshot = await getDoc(doc(db, USERS_COLLECTION, uid));
  if (!snapshot.exists()) return null;

  return normalizeProfile({ id: snapshot.id, ...snapshot.data() });
}

export async function getCurrentUserRecordWithFallback(uid) {
  let localRecord = null;

  try {
    localRecord = await getCurrentUserRecord(uid);
    if (localRecord?.idBitrix != null) return localRecord;
  } catch {
    // fallback to callable
  }

  if (!functionsClient) return localRecord;

  try {
    const callable = httpsCallable(functionsClient, "getCurrentUserProfile");
    const response = await callable({});
    const data = response?.data;
    if (!data) return localRecord;

    const remoteRecord = normalizeProfile(data);
    if (!remoteRecord) return localRecord;

    if (remoteRecord.idBitrix != null) return remoteRecord;
    return localRecord || remoteRecord;
  } catch (error) {
    if (typeof console !== "undefined") {
      console.warn(
        "[userDirectory] Falha ao buscar perfil via getCurrentUserProfile.",
        { uid, error }
      );
    }
    return localRecord;
  }
}

export async function ensureCurrentUserDocument(user) {
  if (!db || !user?.uid) return;

  const userRef = doc(db, USERS_COLLECTION, user.uid);
  const currentDoc = await getDoc(userRef);

  if (!currentDoc.exists()) {
    await setDoc(
      userRef,
      {
        uid: user.uid,
        email: user.email || "",
        perfil: 3,
        ID_Bitrix: null,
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

  if (!currentData.uid) payload.uid = user.uid;
  if (!currentData.email && user.email) payload.email = user.email;
  if (!VALID_PROFILE_VALUES.has(Number(currentData.perfil))) payload.perfil = 3;
  if (currentData.ID_Bitrix != null && currentData.ID_Bitrix !== "") {
    const normalizedIdBitrix = normalizeIdBitrix(currentData.ID_Bitrix);
    if (normalizedIdBitrix == null) {
      payload.ID_Bitrix = null;
    } else if (currentData.ID_Bitrix !== normalizedIdBitrix) {
      payload.ID_Bitrix = normalizedIdBitrix;
    }
  }

  await setDoc(userRef, payload, { merge: true });
}

export async function saveUserProfileRecord(profile) {
  if (!db || !profile?.uid) return;

  const perfil = normalizePerfil(profile.perfil);
  const normalizedIdBitrix = normalizeIdBitrix(
    profile.idBitrix ?? profile.ID_Bitrix ?? profile.ID_bitrix
  );

  await setDoc(
    doc(db, USERS_COLLECTION, profile.uid),
    {
      uid: profile.uid,
      email: String(profile.email || "").trim(),
      perfil,
      ID_Bitrix: normalizedIdBitrix,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function createManagedUserRecord({
  email,
  password,
  perfil,
  idBitrix,
}) {
  if (!functionsClient) {
    throw new Error("Cloud Functions não configurado.");
  }

  const callable = httpsCallable(functionsClient, "createManagedUser");
  const normalizedIdBitrix = normalizeIdBitrix(idBitrix);
  const response = await callable({
    email,
    password,
    perfil: normalizePerfil(perfil),
    ID_Bitrix: normalizedIdBitrix,
  });
  return response?.data || null;
}
