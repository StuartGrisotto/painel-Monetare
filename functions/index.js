const { onCall, HttpsError } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();
const auth = admin.auth();

const USER_PROFILES_COLLECTION = "userProfiles";
const DEFAULT_TYPE = "Empreendimento";
const SUPPORT_EMAIL = "suporte@monetare.com.br";

function deriveFullNameFromEmail(email) {
  const value = String(email || "").trim();
  if (!value.includes("@")) return "Usuario";
  return value.split("@")[0] || "Usuario";
}

exports.syncAuthUsersToProfiles = onCall(async (request) => {
  const callerEmail = String(request.auth?.token?.email || "")
    .trim()
    .toLowerCase();

  if (!request.auth || callerEmail !== SUPPORT_EMAIL) {
    throw new HttpsError(
      "permission-denied",
      "Apenas suporte@monetare.com.br pode sincronizar usuários."
    );
  }

  const profilesByUid = new Map();
  const profilesSnap = await db.collection(USER_PROFILES_COLLECTION).get();
  profilesSnap.forEach((docSnap) => {
    profilesByUid.set(docSnap.id, docSnap.data() || {});
  });

  let imported = 0;
  let pageToken;

  do {
    const result = await auth.listUsers(1000, pageToken);
    pageToken = result.pageToken;

    for (const user of result.users) {
      if (!user.email) continue;

      const existing = profilesByUid.get(user.uid) || {};
      const payload = {
        uid: user.uid,
        email: user.email,
        fullName: existing.fullName || deriveFullNameFromEmail(user.email),
        phone: existing.phone || "",
        type: existing.type || DEFAULT_TYPE,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      };

      if (!existing.createdAt) {
        payload.createdAt = admin.firestore.FieldValue.serverTimestamp();
      }

      await db
        .collection(USER_PROFILES_COLLECTION)
        .doc(user.uid)
        .set(payload, { merge: true });
      imported += 1;
    }
  } while (pageToken);

  return {
    success: true,
    synced: imported,
  };
});

exports.getUserDirectory = onCall(async (request) => {
  const callerEmail = String(request.auth?.token?.email || "")
    .trim()
    .toLowerCase();

  if (!request.auth || callerEmail !== SUPPORT_EMAIL) {
    throw new HttpsError(
      "permission-denied",
      "Apenas suporte@monetare.com.br pode acessar o gerenciador."
    );
  }

  const profilesByUid = new Map();
  const profilesSnap = await db.collection(USER_PROFILES_COLLECTION).get();
  profilesSnap.forEach((docSnap) => {
    profilesByUid.set(docSnap.id, docSnap.data() || {});
  });

  let users = [];
  let pageToken;

  do {
    const result = await auth.listUsers(1000, pageToken);
    pageToken = result.pageToken;

    users = users.concat(
      result.users
        .filter((u) => Boolean(u.email))
        .map((u) => {
          const profile = profilesByUid.get(u.uid) || {};
          return {
            uid: u.uid,
            email: u.email,
            fullName: profile.fullName || deriveFullNameFromEmail(u.email),
            phone: profile.phone || "",
            type: profile.type || DEFAULT_TYPE,
          };
        })
    );
  } while (pageToken);

  users.sort((a, b) => (a.email || "").localeCompare(b.email || ""));

  return { users };
});

exports.saveUserProfileByAdmin = onCall(async (request) => {
  const callerEmail = String(request.auth?.token?.email || "")
    .trim()
    .toLowerCase();

  if (!request.auth || callerEmail !== SUPPORT_EMAIL) {
    throw new HttpsError(
      "permission-denied",
      "Apenas suporte@monetare.com.br pode editar usuários."
    );
  }

  const profile = request.data?.profile || {};
  const uid = String(profile.uid || "").trim();
  const email = String(profile.email || "").trim();

  if (!uid || !email) {
    throw new HttpsError("invalid-argument", "UID e email sao obrigatorios.");
  }

  await db
    .collection(USER_PROFILES_COLLECTION)
    .doc(uid)
    .set(
      {
        uid,
        email,
        fullName: String(profile.fullName || deriveFullNameFromEmail(email)),
        phone: String(profile.phone || ""),
        type: String(profile.type || DEFAULT_TYPE),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

  return { success: true };
});
