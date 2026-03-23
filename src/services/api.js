export async function fetchNegocios(idBitrix) {
  const BASE      = (process.env.REACT_APP_API_URL || "").trim();
  const API_TOKEN = (process.env.REACT_APP_API_TOKEN || "").trim();

  if (!BASE)     throw new Error("REACT_APP_API_URL não configurada.");
  if (!idBitrix) throw new Error("idBitrix não informado.");

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Basic ${API_TOKEN}`,
  };

  const url = `${BASE}?idEmpreendimento=${idBitrix}`;
  const res = await fetch(url, { headers });

  if (!res.ok) {
    let bodyText = "";
    try { bodyText = await res.text(); } catch { bodyText = ""; }
    const suffix = bodyText ? ` - ${bodyText.slice(0, 180)}` : "";
    throw new Error(`Erro ${res.status} ao consultar API${suffix}`);
  }

  const data = await res.json();

  if (Array.isArray(data))           return data;
  if (Array.isArray(data?.negocios)) return data.negocios;
  if (Array.isArray(data?.data))     return data.data;
  return [];
}