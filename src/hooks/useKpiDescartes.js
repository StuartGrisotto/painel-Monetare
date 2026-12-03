import { useMemo } from "react";

function formatCurrency(value) {
  return Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
}

function formatPercent(qty, total) {
  if (!total) return "0,0%";
  return ((Number(qty || 0) / Number(total || 0)) * 100).toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }) + "%";
}

function normalizeMotivo(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export function useKpiDescartes(descarte, totalPropostas) {
  return useMemo(() => {
    const items = Array.isArray(descarte?.items) ? descarte.items : [];
    const isQuitado = (item) => normalizeMotivo(item?.motivo).includes("quitado");
    const quitadoItems = items.filter(isQuitado);
    const descartadoItems = items.filter((item) => !isQuitado(item));

    function buildKpi(itemsGroup) {
      const qty = itemsGroup.reduce((sum, item) => sum + Number(item?.qty || 0), 0);
      const total = itemsGroup.reduce((sum, item) => sum + Number(item?.total || 0), 0);
      const filtered = itemsGroup.flatMap((item) => item?.rows || []);

      return {
        qty,
        total,
        formatted: formatCurrency(total),
        delta: formatPercent(qty, totalPropostas),
        filtered,
      };
    }

    return {
      quitados: buildKpi(quitadoItems),
      descartados: buildKpi(descartadoItems),
    };
  }, [descarte, totalPropostas]);
}
