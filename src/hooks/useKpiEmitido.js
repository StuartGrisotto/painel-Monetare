import { useMemo } from "react";

export function useKpiEmitido(negocios) {
  return useMemo(() => {
    const filtered = negocios.filter((n) => {
      const emitidoDate = n.uF_CRM_1741715854 ?? n.UF_CRM_1741715854;
      const hasEmitidoDate = emitidoDate !== null && emitidoDate !== undefined && String(emitidoDate).trim() !== "";
      return hasEmitidoDate;
    });

    const qty   = filtered.length;
    const total = filtered.reduce((sum, n) => {
      const v = parseFloat(n.opportunity);
      return sum + (isNaN(v) ? 0 : v);
    }, 0);

    const formatted = total.toLocaleString("pt-BR", {
      style: "currency", currency: "BRL", maximumFractionDigits: 0,
    });

    const delta = negocios.length > 0
      ? `${((qty / negocios.length) * 100).toLocaleString("pt-BR", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        })}%`
      : "0,0%";

    return { qty, total, formatted, delta, filtered };
  }, [negocios]);
}
