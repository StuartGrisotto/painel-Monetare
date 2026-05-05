export function stripEtapaNumberPrefix(value) {
  const label = String(value ?? "").trim();
  return label.replace(/^\d+(?:\.\d+)*\s*-\s*/, "").trim();
}

export function formatEtapaDisplayLabel(value, fallback = "") {
  const cleaned = stripEtapaNumberPrefix(value);
  return cleaned || fallback;
}
