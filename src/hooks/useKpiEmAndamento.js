import { useMemo } from "react";

const STAGES_EM_ANDAMENTO = [
  "UC_5NN4RE",
  "UC_JJV3IE",
  "C26:UC_300GZF",
  "NEW",
  "PREPARATION",
  "PREPAYMENT_INVOICE",
  "EXECUTING",
  "C26:EXECUTING",
  "C26:UC_CZO1G1",
  "C26:PREPARATION",
];

function isStageEmAndamento(stageId) {
  if (!stageId) return false;
  const normalized = String(stageId).trim();

  if (STAGES_EM_ANDAMENTO.includes(normalized)) return true;
  if (normalized.startsWith("C26:")) {
    return STAGES_EM_ANDAMENTO.includes(normalized.slice(4));
  }

  return STAGES_EM_ANDAMENTO.includes(`C26:${normalized}`);
}

export function useKpiEmAndamento(negocios) {
  return useMemo(() => {
    const filtered = negocios.filter((n) => isStageEmAndamento(n.stagE_ID));

    const qty   = filtered.length;
    const total = filtered.reduce((sum, n) => {
      const v = parseFloat(n.opportunity);
      return sum + (isNaN(v) ? 0 : v);
    }, 0);

    const percent = negocios.length > 0
      ? (qty / negocios.length) * 100
      : 0;
    const delta = `${percent.toLocaleString("pt-BR", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })}%`;

    const formatted = total.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: 0,
    });

    return { qty, total, formatted, percent, delta, filtered };
  }, [negocios]);
}
