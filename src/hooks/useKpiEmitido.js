import { useMemo } from "react";

export function useKpiEmitido(negocios, aprovadoNegocios) {
  return useMemo(() => {
    const filtered = negocios.filter(n =>
      n.uF_CRM_1741715854 !== null && n.uF_CRM_1741715854 !== undefined
    );

    const qty   = filtered.length;
    const total = filtered.reduce((sum, n) => {
      const v = parseFloat(n.opportunity);
      return sum + (isNaN(v) ? 0 : v);
    }, 0);

    const formatted = total.toLocaleString("pt-BR", {
      style: "currency", currency: "BRL", maximumFractionDigits: 0,
    });

    const qtyAprovado = aprovadoNegocios.length;
    const delta = qtyAprovado > 0
      ? `${((qty / qtyAprovado) * 100).toFixed(1)}%`
      : "0%";

    return { qty, total, formatted, delta };
  }, [negocios, aprovadoNegocios]);
}