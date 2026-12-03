import { useMemo } from "react";

export function useKpiAprovado(negocios) {
  return useMemo(() => {
    const filtered = negocios.filter((n) => {
      const approvalDate = n.uF_CRM_1741716991 ?? n.UF_CRM_1741716991;
      const hasApprovalDate = approvalDate !== null && approvalDate !== undefined && String(approvalDate).trim() !== "";
      return hasApprovalDate;
    });

    const qty   = filtered.length;
    const total = filtered.reduce((sum, n) => {
      const v = parseFloat(n.opportunity);
      return sum + (isNaN(v) ? 0 : v);
    }, 0);

    const formatted = total.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: 0,
    });

    const percent = negocios.length > 0
      ? ((qty / negocios.length) * 100).toLocaleString("pt-BR", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        })
      : "0,0";

    return { qty, total, formatted, delta: `${percent}%`, filtered };
  }, [negocios]);
}
