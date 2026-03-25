import { useMemo } from "react";

const PIPE_STAGE_CONFIG = [
  { stageId: "C26:NEW", label: "Lead" },
  { stageId: "C26:EXECUTING", label: "Entrevista Realizada" },
  { stageId: "C26:UC_CZO1G1", label: "Simulação Enviada" },
  { stageId: "C26:PREPARATION", label: "Retornar" },
  { stageId: "C26:PREPAYMENT_INVOIC", label: "Sem Contato" },
  { stageId: "C26:UC_300GZF", label: "Standby" },
  { stageId: "C26:UC_309BB3", label: "Aguardando Habite-se" },
  { stageId: "LOSE", label: "Descarte" },
  { stageId: "C26:LOSE", label: "Descarte" },
];

const PIPE_STAGE_LABEL_BY_ID = PIPE_STAGE_CONFIG.reduce((acc, item) => {
  acc[item.stageId] = item.label;
  return acc;
}, {});

function resolveStageLabel(stageId) {
  if (!stageId) return "";
  const normalized = String(stageId).trim();
  const prefixed = normalized.startsWith("C26:") ? normalized : `C26:${normalized}`;
  return PIPE_STAGE_LABEL_BY_ID[normalized] || PIPE_STAGE_LABEL_BY_ID[prefixed] || "";
}

export function useGraficoPipe(negocios) {
  return useMemo(() => {
    const map = {};

    PIPE_STAGE_CONFIG.forEach(({ label }) => {
      if (!map[label]) map[label] = { qty: 0, total: 0 };
    });

    negocios.forEach(n => {
      const label = resolveStageLabel(n.stagE_ID);
      if (!label) return;

      if (!map[label]) map[label] = { qty: 0, total: 0 };
      map[label].qty += 1;
      const v = parseFloat(n.opportunity);
      map[label].total += isNaN(v) ? 0 : v;
    });

    const orderedLabels = [];
    PIPE_STAGE_CONFIG.forEach(({ label }) => {
      if (!orderedLabels.includes(label)) orderedLabels.push(label);
    });

    return orderedLabels.map(label => ({
      label,
      qty: map[label]?.qty || 0,
      total: map[label]?.total || 0,
      descarte: label === "Descarte",
    }));
  }, [negocios]);
}
