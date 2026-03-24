const { onCall, HttpsError } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();
const auth = admin.auth();

const USERS_COLLECTION = "users";
const ALLOWED_PROFILES = new Set([1, 2, 3]);

function normalizePerfil(value) {
  const parsed = Number(value);
  return ALLOWED_PROFILES.has(parsed) ? parsed : 3;
}

function normalizeIdBitrix(value) {
  if (value === undefined || value === null || value === "") return null;
  const parsed = Number(value);
  if (!Number.isInteger(parsed)) {
    throw new HttpsError(
      "invalid-argument",
      "ID_Bitrix deve ser um numero inteiro."
    );
  }
  return parsed;
}

function normalizeUserProfilePayload(raw = {}) {
  return {
    uid: String(raw.uid || "").trim(),
    email: String(raw.email || "").trim(),
    perfil: normalizePerfil(raw.perfil),
    ID_Bitrix: normalizeIdBitrix(raw.ID_Bitrix ?? raw.ID_bitrix),
  };
}

async function assertAdmin(request) {
  if (!request.auth?.uid) {
    throw new HttpsError("unauthenticated", "Usuário não autenticado.");
  }

  const userSnap = await db.collection(USERS_COLLECTION).doc(request.auth.uid).get();
  if (!userSnap.exists) {
    throw new HttpsError("permission-denied", "Perfil do usuário não encontrado.");
  }

  const perfil = Number(userSnap.data()?.perfil);
  if (perfil !== 1) {
    throw new HttpsError("permission-denied", "Apenas Admin pode gerenciar usuários.");
  }
}

exports.createManagedUser = onCall(async (request) => {
  try {
    await assertAdmin(request);

    const email = String(request.data?.email || "").trim().toLowerCase();
    const password = String(request.data?.password || "");
    const perfil = normalizePerfil(request.data?.perfil);
    const idBitrix = normalizeIdBitrix(
      request.data?.ID_Bitrix ?? request.data?.ID_bitrix
    );

    if (!email || !password) {
      throw new HttpsError(
        "invalid-argument",
        "Email e senha são obrigatórios."
      );
    }

    if (password.length < 6) {
      throw new HttpsError(
        "invalid-argument",
        "Senha deve ter ao menos 6 caracteres."
      );
    }

    const createdUser = await auth.createUser({
      email,
      password,
    });

    await db.collection(USERS_COLLECTION).doc(createdUser.uid).set(
      {
        uid: createdUser.uid,
        email,
        perfil,
        ID_Bitrix: idBitrix,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    return {
      uid: createdUser.uid,
      email,
      perfil,
      ID_Bitrix: idBitrix,
    };
  } catch (error) {
    const firebaseFnCode = String(error?.code || "");
    const firebaseFnMessage = String(error?.message || "");

    if (error instanceof HttpsError) {
      throw error;
    }

    if (firebaseFnCode === "permission-denied") {
      throw new HttpsError(
        "permission-denied",
        firebaseFnMessage || "Sem permissão para criar usuários."
      );
    }
    if (firebaseFnCode === "invalid-argument") {
      throw new HttpsError(
        "invalid-argument",
        firebaseFnMessage || "Argumentos inválidos."
      );
    }
    if (firebaseFnCode === "already-exists") {
      throw new HttpsError(
        "already-exists",
        firebaseFnMessage || "Usuário já existe."
      );
    }

    if (firebaseFnCode === "auth/email-already-exists") {
      throw new HttpsError("already-exists", "Este email já está cadastrado.");
    }
    if (firebaseFnCode === "auth/invalid-password") {
      throw new HttpsError(
        "invalid-argument",
        "Senha inválida para criação do usuário."
      );
    }
    if (firebaseFnCode === "auth/invalid-email") {
      throw new HttpsError("invalid-argument", "Email inválido.");
    }
    if (firebaseFnCode === "auth/insufficient-permission") {
      throw new HttpsError(
        "permission-denied",
        "Service account sem permissão para criar usuário no Auth."
      );
    }

    const diagnostic = firebaseFnCode
      ? `Falha interna ao criar usuário [${firebaseFnCode}] ${firebaseFnMessage}`
      : "Falha interna ao criar usuário.";
    throw new HttpsError("internal", diagnostic.slice(0, 250));
  }
});

exports.getCurrentUserProfile = onCall(async (request) => {
  if (!request.auth?.uid) {
    throw new HttpsError("unauthenticated", "Usuário não autenticado.");
  }

  const uid = request.auth.uid;
  const tokenEmail = String(request.auth.token?.email || "")
    .trim()
    .toLowerCase();

  const byEmailFallback = async () => {
    if (!tokenEmail) return null;

    const byEmailSnap = await db
      .collection(USERS_COLLECTION)
      .where("email", "==", tokenEmail)
      .limit(1)
      .get();

    if (byEmailSnap.empty) {
      return null;
    }

    const foundDoc = byEmailSnap.docs[0];
    const found = foundDoc.data() || {};

    return normalizeUserProfilePayload({
      ...found,
      uid: found.uid || foundDoc.id,
    });
  };

  const directDoc = await db.collection(USERS_COLLECTION).doc(uid).get();
  if (directDoc.exists) {
    const directProfile = normalizeUserProfilePayload({
      ...(directDoc.data() || {}),
      uid,
    });

    // If direct profile is incomplete, try fallback by email.
    if (directProfile.ID_Bitrix != null) {
      return directProfile;
    }

    const fallbackProfile = await byEmailFallback();
    return fallbackProfile || directProfile;
  }

  return await byEmailFallback();
});
