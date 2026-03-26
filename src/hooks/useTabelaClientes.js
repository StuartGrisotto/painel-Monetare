import { useMemo } from "react";

const PIPE_STAGE_CONFIG = [
  { stageId: "C26:NEW", label: "Lead" },
  { stageId: "C26:EXECUTING", label: "Entrevista Realizada" },
  { stageId: "C26:UC_CZO1G1", label: "Simulacao Enviada" },
  { stageId: "C26:PREPARATION", label: "Retornar" },
  { stageId: "C26:PREPAYMENT_INVOIC", label: "Sem Contato" },
  { stageId: "C26:UC_300GZF", label: "Standby" },
  { stageId: "LOSE", label: "Descarte" },
  { stageId: "C26:LOSE", label: "Descarte" },
  { stageId: "UC_JJV3IE", label: "Repescagem" },
  { stageId: "UC_EVVWPI", label: "Finalizados" },
  { stageId: "UC_5NN4RE", label: "CheckList" },
  { stageId: "FINAL_INVOICE", label: "Emissao de Contrato" },
  { stageId: "C26:UC_309BB3", label: "Aguardando Habite-se" },
  {stageId: "UC_PZ1IF9", label: "Registro"},
];

const PIPE_STAGE_LABEL_BY_ID = PIPE_STAGE_CONFIG.reduce((acc, item) => {
  acc[item.stageId] = item.label;
  return acc;
}, {});

function resolveClienteStatus(stageId) {
  const normalizedStage = String(stageId ?? "").trim();
  if (!normalizedStage) return "-";
  const prefixed = normalizedStage.startsWith("C26:")
    ? normalizedStage
    : `C26:${normalizedStage}`;
  return (
    PIPE_STAGE_LABEL_BY_ID[normalizedStage] ||
    PIPE_STAGE_LABEL_BY_ID[prefixed] ||
    normalizedStage
  );
}

export function useTabelaClientes(negocios, limit = 8) {
  return useMemo(() => {
    const ordenados = [...negocios].sort((a, b) =>
      (a.title ?? "").localeCompare(b.title ?? "", "pt-BR")
    );

    const recorte = Number.isFinite(limit) ? ordenados.slice(0, limit) : ordenados;

    return recorte.map((n) => ({
      id: n.id,
      title: n.title,
      opportunity: parseFloat(n.opportunity) || 0,
      formatted: (parseFloat(n.opportunity) || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
        maximumFractionDigits: 0,
      }),
      status: resolveClienteStatus(n.stagE_ID),
      banco: n.instituicaoFinanceira ?? "-",
      comentario: n.uF_CRM_67D07C1FB9C66 ?? "-",
      dataCriacao: new Date(n.datE_CREATE).toLocaleDateString("pt-BR"),
    }));
  }, [negocios, limit]);
}
