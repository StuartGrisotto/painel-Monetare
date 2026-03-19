import { useMemo } from "react";

export function useGraficoPipe(negocios) {
  return useMemo(() => {
    const map = {};

    negocios.forEach(n => {
      const label = n.statusProposta?.trim();
      if (!label) return;
      if (!map[label]) map[label] = { qty: 0, total: 0 };
      map[label].qty += 1;
      const v = parseFloat(n.opportunity);
      map[label].total += isNaN(v) ? 0 : v;
    });

    return Object.entries(map)
      .map(([label, { qty, total }]) => ({
        label,
        qty,
        total,
        descarte: label === "Descarte",
      }))
      .sort((a, b) => b.qty - a.qty);
  }, [negocios]);
}