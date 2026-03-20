const AUTH_ERROR_MESSAGES = {
  "auth/invalid-email": "E-mail inválido.",
  "auth/user-disabled": "Este usuário está desativado.",
  "auth/user-not-found": "Usuário não encontrado.",
  "auth/wrong-password": "Senha inválida.",
  "auth/invalid-credential": "E-mail ou senha inválidos.",
  "auth/email-already-in-use": "Este e-mail já está em uso.",
  "auth/weak-password": "A senha precisa ter pelo menos 6 caracteres.",
  "auth/network-request-failed":
    "Falha de conexão. Verifique sua internet e tente novamente.",
  "auth/too-many-requests":
    "Muitas tentativas. Aguarde um pouco e tente novamente.",
};

export function getAuthErrorMessage(error) {
  if (!error) return "Não foi possível autenticar. Tente novamente.";
  return (
    AUTH_ERROR_MESSAGES[error.code] ||
    error.message ||
    "Não foi possível autenticar. Tente novamente."
  );
}
