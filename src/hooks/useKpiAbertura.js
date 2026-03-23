import { useMemo } from "react";

export function useKpiAbertura(negocios) {
  return useMemo(() => {
    const filtered = negocios;
    const qty   = negocios.length;
    const total = negocios.reduce((sum, n) => {
      const v = parseFloat(n.opportunity);
      return sum + (isNaN(v) ? 0 : v);
    }, 0);

    const formatted = total.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: 0,
    });

    return { qty, total, formatted, filtered };
  }, [negocios]);
}
