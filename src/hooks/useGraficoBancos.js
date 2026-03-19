import { useMemo } from "react";

const CORES = {
  BRB:      "#003a5d",
  Santander:"#ec0000",
  Itaú:     "#f58220",
  Inter:    "#ff7a00",
  Bradesco: "#cc092f",
  Caixa:    "#006ab3",
  Outros:   "#94a3b8",
};

export function useGraficoBancos(negocios) {
  return useMemo(() => {
    const map = {};

    negocios.forEach(n => {
      const banco = n.instituicaoFinanceira?.trim() || "Outros";
      if (!map[banco]) map[banco] = { qty: 0, total: 0 };
      map[banco].qty += 1;
      const v = parseFloat(n.opportunity);
      map[banco].total += isNaN(v) ? 0 : v;
    });

    return Object.entries(map)
      .map(([name, { qty, total }]) => ({
        name,
        qty,
        total,
        value: qty, // recharts usa value para o tamanho da fatia
        color: CORES[name] ?? CORES.Outros,
        formatted: total.toLocaleString("pt-BR", {
          style: "currency", currency: "BRL", maximumFractionDigits: 0,
        }),
      }))
      .sort((a, b) => b.qty - a.qty);
  }, [negocios]);
}