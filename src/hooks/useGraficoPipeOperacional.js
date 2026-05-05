import { useMemo } from "react";

const STAGES = [
  { key: "UC_6AAQ9Q", label: "Novas propostas" },
  { key: "C26:UC_ZP9AI2", label: "Novas propostas" },
  { key: "UC_5NN4RE", label: "Checklist" },
  { key: "UC_JJV3IE", label: "Standby" },
  { key: "NEW", label: "Análise de crédito" },
  { key: "PREPARATION", label: "Análise de garantia" },
  { key: "PREPAYMENT_INVOICE", label: "Montagem de dossiê" },
  { key: "EXECUTING", label: "Análise jurídica" },
  { key: "FINAL_INVOICE", label: "Emissão de contrato" },
  { key: "UC_B7JG7I", label: "Assinatura" },
  { key: "UC_PZ1IF9", label: "Registro" },
  { key: "UC_9NOKGC", label: "Liberação de recurso" },
];

const LABELS_ORDER = [...new Set(STAGES.map((stage) => stage.label))];

function getStageId(deal) {
  return deal?.stagE_ID ?? deal?.stageid ?? deal?.stageId ?? deal?.stageID ?? deal?.STAGE_ID ?? "";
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

export function useGraficoPipeOperacional(negocios) {
  return useMemo(() => {
    if (!negocios?.length) return LABELS_ORDER.map((label) => ({ fase: label, qty: 0, total: 0 }));

    const stageToLabel = {};
    STAGES.forEach((stage) => {
      stageToLabel[stage.key] = stage.label;
      if (!String(stage.key).startsWith("C26:")) {
        stageToLabel[`C26:${stage.key}`] = stage.label;
      }
    });

    const map = {};
    LABELS_ORDER.forEach((label) => {
      map[label] = { qty: 0, total: 0 };
    });

    negocios.forEach((deal) => {
      const stageId = String(getStageId(deal)).trim();
      const label = stageToLabel[stageId];
      if (!label) return;

      map[label].qty += 1;
      map[label].total += parseOpportunityValue(deal.opportunity);
    });

    return LABELS_ORDER.map((label) => ({
      fase: label,
      qty: map[label].qty,
      total: map[label].total,
    }));
  }, [negocios]);
}
