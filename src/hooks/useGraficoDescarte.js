import { useMemo } from "react";

export function useGraficoDescarte(negocios) {
  return useMemo(() => {
    if (!negocios?.length) return { total: 0, items: [] };

    const descartados = negocios.filter(n => 
  n.stagE_ID === "LOSE" || n.stagE_ID === "C26:LOSE"
);
    const map = {};

    descartados.forEach(n => {
      const motivo = n.uF_CRM_1741712803?.trim() || "Não informado";
      if (!map[motivo]) map[motivo] = { qty: 0, total: 0 };
      map[motivo].qty += 1;
      const v = parseFloat(n.opportunity);
      map[motivo].total += isNaN(v) ? 0 : v;
    });

    const items = Object.entries(map)
      .map(([motivo, { qty, total }]) => ({ motivo, qty, total }))
      .sort((a, b) => b.qty - a.qty);

    return { total: descartados.length, items };
  }, [negocios]);
}