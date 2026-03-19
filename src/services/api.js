const BASE = process.env.REACT_APP_API_URL;
const TOKEN = btoa(
  `${process.env.REACT_APP_API_USER}:${process.env.REACT_APP_API_PASS}`
);

const headers = {
  Authorization: `Basic ${process.env.REACT_APP_API_TOKEN}`,
  "Content-Type": "application/json",
};

export async function fetchNegocios() {
  const res = await fetch(BASE, { headers });
  if (!res.ok) throw new Error(`Erro ${res.status}`);
  const data = await res.json();
  return data.negocios ?? data;
}