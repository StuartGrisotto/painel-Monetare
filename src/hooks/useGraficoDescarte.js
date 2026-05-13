import { useMemo } from "react";
import { ETAPA_LABEL_BY_ID, formatEtapaDisplayLabel, resolveEtapaDisplayLabel } from "../utils/etapaLabels";

const VALID_ETAPA_LABELS = new Set(
  Object.values(ETAPA_LABEL_BY_ID).map((label) => formatEtapaDisplayLabel(label))
);

function getDisplayValue(value) {
  if (value == null) return "";

  if (Array.isArray(value)) {
    const first = value.find((item) => String(getDisplayValue(item)).trim());
    return getDisplayValue(first);
  }

  if (typeof value === "object") {
    const candidate =
      value.name ??
      value.NAME ??
      value.label ??
      value.LABEL ??
      Object.values(value).find((item) => String(getDisplayValue(item)).trim());
    return getDisplayValue(candidate);
  }

  return String(value).trim();
}

function getStageId(deal) {
  return deal?.stagE_ID ?? deal?.stageid ?? deal?.stageId ?? deal?.stageID ?? deal?.STAGE_ID ?? "";
}

function isDescarteStage(stageId) {
  const normalized = String(stageId || "").trim();
  return normalized === "LOSE" || normalized === "C26:LOSE";
}

function getEtapaDescarteLabel(deal) {
  const etapaIdOrLabel =
    getDisplayValue(deal?.UF_CRM_1777404591) ||
    getDisplayValue(deal?.uF_CRM_1777404591);
  return String(etapaIdOrLabel || "").trim();
}

function parseOpportunityValue(rawValue) {
  if (typeof rawValue === "number") return Number.isFinite(rawValue) ? rawValue : 0;
  const text = String(rawValue ?? "").trim();
  if (!text) return 0;

  const normalized = text
    .replace(/[R$\s]/g, "")
    .replace(/\./g, "")
    .replace(",", ".");

  const parsed = Number(normalized);
  if (Number.isFinite(parsed)) return parsed;

  const fallback = parseFloat(String(rawValue).replace(/[^\d.-]/g, ""));
  return Number.isFinite(fallback) ? fallback : 0;
}

function resolveDescarteMotivo(rawMotivo) {
  const normalized = String(rawMotivo ?? "").trim();
  if (!normalized) return "Não informado";
  if (ETAPA_LABEL_BY_ID[normalized]) return resolveEtapaDisplayLabel(normalized, "Não informado");

  const displayLabel = formatEtapaDisplayLabel(normalized);
  return VALID_ETAPA_LABELS.has(displayLabel) ? displayLabel : "Não informado";
}

export function useGraficoDescarte(negocios) {
  return useMemo(() => {
    if (!negocios?.length) return { total: 0, items: [] };

    const descartados = negocios.filter((deal) => isDescarteStage(getStageId(deal)));
    const map = {};

    descartados.forEach((deal) => {
      const rawMotivo = getEtapaDescarteLabel(deal);
      const motivo = resolveDescarteMotivo(rawMotivo);
      if (!map[motivo]) map[motivo] = { qty: 0, total: 0, rows: [] };
      map[motivo].qty += 1;
      map[motivo].total += parseOpportunityValue(deal.opportunity);
      map[motivo].rows.push(deal);
    });

    const items = Object.entries(map)
      .map(([motivo, { qty, total, rows }]) => ({ motivo, qty, total, rows }))
      .sort((a, b) => b.qty - a.qty);

    const totalFiltrado = items.reduce((sum, item) => sum + item.qty, 0);

    return { total: totalFiltrado, items };
  }, [negocios]);
}
