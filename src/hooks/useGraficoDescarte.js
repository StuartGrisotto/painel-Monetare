import { useMemo } from "react";
import { formatEtapaDisplayLabel } from "../utils/etapaLabels";

const DESCARTE_ETAPA_LABEL_BY_ID = {
  "1212": "09 - CANCELADO/ DESISTÊNCIA",
  "1214": "09.1 - QUITAR A VISTA",
  "1216": "09.10 - FAZER SESSÃO DE DIREITO - TRANFERÊNCIA DO IMÓVEL",
  "1218": "09.11 - SEM RETORNO",
  "1220": "09.12 - OUTROS MOTIVOS",
  "1222": "09.2 - FAZER DISTRATO",
  "1224": "09.3 - FECHOU COM OUTRO CORRESPONDENTE",
  "1226": "09.4 - VENDEU ÁGIO",
  "1228": "09.5 - PARCELA DE FINANCIAMENTO MAIOR DO QUE DA CONSTRUTORA",
  "1230": "09.6 - ESPERAR HABITE-SE",
  "1232": "09.7 - RENDA ESTRANGEIRA",
  "1236": "09.9 - NÃO QUER FINANCIAR COM O BRB",
  "1234": "9.8 - RENDA NÃO COMPORTA",
};

const DESCARTE_ETAPA_LABELS = new Set(Object.values(DESCARTE_ETAPA_LABEL_BY_ID));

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
  const normalized = String(etapaIdOrLabel || "").trim();

  return DESCARTE_ETAPA_LABEL_BY_ID[normalized] || normalized;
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

export function useGraficoDescarte(negocios) {
  return useMemo(() => {
    if (!negocios?.length) return { total: 0, items: [] };

    const descartados = negocios.filter((deal) => isDescarteStage(getStageId(deal)));
    const map = {};

    descartados.forEach((deal) => {
      const rawMotivo = getEtapaDescarteLabel(deal);
      if (!DESCARTE_ETAPA_LABELS.has(rawMotivo)) return;

      const motivo = formatEtapaDisplayLabel(rawMotivo, rawMotivo);
      if (!map[motivo]) map[motivo] = { qty: 0, total: 0 };
      map[motivo].qty += 1;
      map[motivo].total += parseOpportunityValue(deal.opportunity);
    });

    const items = Object.entries(map)
      .map(([motivo, { qty, total }]) => ({ motivo, qty, total }))
      .sort((a, b) => b.qty - a.qty);

    const totalFiltrado = items.reduce((sum, item) => sum + item.qty, 0);

    return { total: totalFiltrado, items };
  }, [negocios]);
}
