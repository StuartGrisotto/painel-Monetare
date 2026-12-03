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

  return parseNegociosResponse(await res.json());
}

export async function fetchNegociosGeral() {
  const BASE      = (process.env.REACT_APP_API_URL || "").trim();
  const API_TOKEN = (process.env.REACT_APP_API_TOKEN || "").trim();

  if (!BASE) throw new Error("REACT_APP_API_URL não configurada.");

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Basic ${API_TOKEN}`,
  };

  const url = BASE;
  const res = await fetch(url, { headers });

  if (!res.ok) {
    let bodyText = "";
    try { bodyText = await res.text(); } catch { bodyText = ""; }
    const suffix = bodyText ? ` - ${bodyText.slice(0, 180)}` : "";
    throw new Error(`Erro ${res.status} ao consultar API${suffix}`);
  }

  return parseNegociosResponse(await res.json());
}

function parseNegociosResponse(data) {
  if (Array.isArray(data))           return data;
  if (Array.isArray(data?.negocios)) return data.negocios;
  if (Array.isArray(data?.data))     return data.data;
  return [];
}

function getFirstValueFromProperty(item, propertyId) {
  const property = item?.[`PROPERTY_${propertyId}`];
  if (property == null) return "";
  if (typeof property === "string") return property.trim();
  if (Array.isArray(property)) {
    const first = property.find((v) => v != null && v !== "");
    return first == null ? "" : String(first).trim();
  }
  if (typeof property === "object") {
    const first = Object.values(property).find((v) => v != null && v !== "");
    return first == null ? "" : String(first).trim();
  }
  return String(property).trim();
}

export async function fetchEmpreendimento(idBitrix) {
  const BASE_EMP = (process.env.REACT_APP_API_EMP || "").trim();
  if (!BASE_EMP) throw new Error("REACT_APP_API_EMP não configurada.");
  if (!idBitrix) throw new Error("idBitrix não informado.");

  const url = `${BASE_EMP}${encodeURIComponent(String(idBitrix).trim())}`;
  const res = await fetch(url);

  if (!res.ok) {
    let bodyText = "";
    try { bodyText = await res.text(); } catch { bodyText = ""; }
    const suffix = bodyText ? ` - ${bodyText.slice(0, 180)}` : "";
    throw new Error(`Erro ${res.status} ao consultar API de empreendimento${suffix}`);
  }

  const data = await res.json();
  const item =
    (Array.isArray(data?.result) && data.result[0]) ||
    (Array.isArray(data) && data[0]) ||
    null;

  if (!item) return null;

  return {
    id: String(item.ID || "").trim(),
    name: String(item.NAME || "").trim(),
    address: getFirstValueFromProperty(item, 186),
    area: getFirstValueFromProperty(item, 178),
    rooms: getFirstValueFromProperty(item, 180),
    suites: getFirstValueFromProperty(item, 182),
    garage: getFirstValueFromProperty(item, 184),
    link: getFirstValueFromProperty(item, 188),
    // DATA_HABITE_SE é retornado como PROPERTY_190 pela lista do Bitrix.
    dataHabiteSe: getFirstValueFromProperty(item, 190)
      .replace(/^(\d{4})-(\d{2})-(\d{2})(?:[T ].*)?$/, "$3/$2/$1"),
  };
}
