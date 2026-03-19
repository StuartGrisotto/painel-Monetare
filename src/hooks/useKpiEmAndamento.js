import { useMemo } from "react";

const STAGES_EM_ANDAMENTO = [
  "UC_5NN4RE", "NEW", "PREPARATION", "PREPAYMENT_INVOICE",
  "EXECUTING", "FINAL_INVOICE", "UC_B7JG7I", "UC_PZ1IF9"
];

export function useKpiEmAndamento(negocios) {
  return useMemo(() => {
    const filtered = negocios.filter(n =>
      STAGES_EM_ANDAMENTO.includes(n.stagE_ID)
    );

    const qty   = filtered.length;
    const total = filtered.reduce((sum, n) => {
      const v = parseFloat(n.opportunity);
      return sum + (isNaN(v) ? 0 : v);
    }, 0);

    const percent = negocios.length > 0
      ? Math.round((qty / negocios.length) * 100)
      : 0;

    const formatted = total.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: 0,
    });

    return { qty, total, formatted, percent };
  }, [negocios]);
}