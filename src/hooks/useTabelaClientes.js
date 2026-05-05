import { useMemo } from "react";

import { formatEtapaDisplayLabel } from "../utils/etapaLabels";

const PIPE_STAGE_CONFIG = [
  {stageId: "C26:NEW", label: "Lead" },
  {stageId: "C26:EXECUTING", label: "Entrevista Realizada" },
  {stageId: "C26:UC_CZO1G1", label: "Simulacao Enviada" },
  {stageId: "C26:PREPARATION", label: "Retornar" },
  {stageId: "C26:PREPAYMENT_INVOIC", label: "Sem Contato" },
  {stageId: "C26:UC_300GZF", label: "Standby" },
  {stageId: "LOSE", label: "Descarte" },
  {stageId: "C26:LOSE", label: "Descarte" },
  {stageId: "UC_JJV3IE", label: "Repescagem"},
  {stageId: "UC_EVVWPI", label: "Finalizados"},
  {stageId: "UC_5NN4RE", label: "CheckList"},
  {stageId: "FINAL_INVOICE", label: "Emissao de Contrato"},
  {stageId: "C26:UC_309BB3", label: "Aguardando Habite-se"},
  {stageId: "UC_PZ1IF9", label: "Registro"},
  {stageId: "C26:UC_KXORY1", label: "Outra Acessoria"},
  {stageId: "NEW", label: "Análise de crédito",},
  {stageId: "UC_0BV1EC", label: "Repescagem"},
  {stageId: "PREPAYMENT_INVOICE", label: "Montagem de dossiê"},
  {stageId: "UC_B7JG7I", label: "Assinatura"},
  {stageId: "EXECUTING", label: "Análise jurídica"},
];

const PIPE_STAGE_LABEL_BY_ID = PIPE_STAGE_CONFIG.reduce((acc, item) => {
  acc[item.stageId] = item.label;
  return acc;
}, {});

const ETAPA_LABEL_BY_ID = {
  "1192": "00.1 - Contato IA Realizado",
  "1194": "01.1 - 1° Contato Sem Retorno",
  "1196": "01.2 - 2° Contato Sem Retorno",
  "1198": "01.3 - 3° Contato Sem Retorno",
  "1200": "01.4 - Simulação em Analise",
  "1202": "01.5 - Aguardando Docs",
  "1204": "02.1 - Decidindo Fin/Quitar",
  "1206": "02.2 - Aguardando Habite-se",
  "1208": "02.3 - Venda da Unidade",
  "1210": "02.4 - Aguardando, Aprovado em outra IF",
  "1238": "02.5 - Restrição no CPF",
  "1212": "09 - CANCELADO/ DESISTÊNCIA",
  "1214": "09.1 - QUITAR A VISTA",
  "1216": "09.10 - FAZER SESSÃO DE DIREITO - TRANFERÊNCIA DO IMÓVEL",
  "1218": "09.11 - SEM RETORNO",
  "1220": "09.12 - OUTROS MOTIVOS",
  "1222": "09.2 - FAZER DISTRATO",
  "1224": "09.3 - FECHOU COM OUTRO CORRESPONDENTE",
  "1226": "09.4 - VENDEU ÁGIO",
  "1228": "09.5 - PARCELA DE FINANCIAMENTO MAIOR DO QUE DA CONSTRUTORA",
  "1230": "09.6 - ESPERAR HABITE-SE",
  "1232": "09.7 - RENDA ESTRANGEIRA",
  "1234": "9.8 - RENDA NÃO COMPORTA",
  "1236": "09.9 - NÃO QUER FINANCIAR COM O BRB",
};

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

function getDisplayValue(value) {
  if (value == null) return "";

  if (Array.isArray(value)) {
    const first = value.find((item) => getDisplayValue(item));
    return getDisplayValue(first);
  }

  if (typeof value === "object") {
    const candidate =
      value.name ??
      value.NAME ??
      value.label ??
      value.LABEL ??
      Object.values(value).find((item) => getDisplayValue(item));
    return getDisplayValue(candidate);
  }

  return String(value).trim();
}

function getEtapaValue(deal) {
  const etapaIdOrLabel =
    getDisplayValue(deal?.UF_CRM_1777404591) ||
    getDisplayValue(deal?.uF_CRM_1777404591);
  const normalized = String(etapaIdOrLabel || "").trim();

  return formatEtapaDisplayLabel(ETAPA_LABEL_BY_ID[normalized] || normalized, "-");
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
      etapa: getEtapaValue(n),
      banco: n.instituicaoFinanceira ?? "-",
      comentario: n.uF_CRM_67D07C1FB9C66 ?? "-",
      dataCriacao: new Date(n.datE_CREATE).toLocaleDateString("pt-BR"),
    }));
  }, [negocios, limit]);
}
