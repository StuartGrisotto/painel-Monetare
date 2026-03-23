const BASE = (process.env.REACT_APP_API_URL || "").trim();
const API_TOKEN = (process.env.REACT_APP_API_TOKEN || "").trim();
const API_USER = (
  process.env.REACT_APP_API_USER ||
  process.env.VITE_API_BITRIX_USER ||
  ""
).trim();
const API_PASS = (
  process.env.REACT_APP_API_PASS ||
  process.env.VITE_API_BITRIX_PASS ||
  ""
).trim();
const API_AUTH_SCHEME = (process.env.REACT_APP_API_AUTH_SCHEME || "basic")
  .trim()
  .toLowerCase();

function buildHeaders() {
  const headers = {
    "Content-Type": "application/json",
  };

  let authValue = "";
  if (API_TOKEN) {
    if (
      API_TOKEN.toLowerCase().startsWith("basic ") ||
      API_TOKEN.toLowerCase().startsWith("bearer ")
    ) {
      authValue = API_TOKEN;
    } else if (API_AUTH_SCHEME === "bearer") {
      authValue = `Bearer ${API_TOKEN}`;
    } else {
      authValue = `Basic ${API_TOKEN}`;
    }
  } else if (API_USER && API_PASS) {
    authValue = `Basic ${btoa(`${API_USER}:${API_PASS}`)}`;
  }

  if (authValue) {
    headers.Authorization = authValue;
  }

  return headers;
}

function parseNegocios(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.negocios)) return data.negocios;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

export async function fetchNegocios() {
  if (!BASE) {
    throw new Error("REACT_APP_API_URL não configurada.");
  }

  const res = await fetch(BASE, { headers: buildHeaders() });
  if (!res.ok) {
    let bodyText = "";
    try {
      bodyText = await res.text();
    } catch {
      bodyText = "";
    }
    const suffix = bodyText ? ` - ${bodyText.slice(0, 180)}` : "";
    throw new Error(`Erro ${res.status} ao consultar API${suffix}`);
  }

  const data = await res.json();
  return parseNegocios(data);
}
