import { useMemo } from "react";

export function useTabelaClientes(negocios, limit = 8) {
  return useMemo(() => {
    const ordenados = [...negocios]
      .sort((a, b) => (a.title ?? "").localeCompare(b.title ?? "", "pt-BR"));

    const recorte = Number.isFinite(limit) ? ordenados.slice(0, limit) : ordenados;

    return recorte.map(n => ({
        id:          n.id,
        title:       n.title,
        opportunity: parseFloat(n.opportunity) || 0,
        formatted:   (parseFloat(n.opportunity) || 0).toLocaleString("pt-BR", {
                       style: "currency", currency: "BRL", maximumFractionDigits: 0,
                     }),
        status:      n.statusProposta ?? "—",
        banco:       n.instituicaoFinanceira ?? "—",
        comentario:  n.uF_CRM_67D07C1FB9C66 ?? "—",
        dataCriacao: new Date(n.datE_CREATE).toLocaleDateString("pt-BR"),
      }));
  }, [negocios, limit]);
}
