import { useMemo } from "react";

const DESCARTE_MOTIVO_LABEL_BY_CODE = {
  "410292": "Quitar à vista",
  "410298": "Vendeu ágio",
  "410324": "Outros",
  "410294": "Fazer distrato",
  "410296": "Fechou com outro correspondente",
};

export function useGraficoDescarte(negocios) {
  return useMemo(() => {
    if (!negocios?.length) return { total: 0, items: [] };

    const descartados = negocios.filter(
      n => n.stagE_ID === "LOSE" || n.stagE_ID === "C26:LOSE"
    );
    const map = {};

    descartados.forEach(n => {
      const motivoCode = n.uF_CRM_1741712803?.trim();
      const motivo =
        DESCARTE_MOTIVO_LABEL_BY_CODE[motivoCode] || motivoCode || "Não informado";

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
