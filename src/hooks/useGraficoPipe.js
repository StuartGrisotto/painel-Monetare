import { useMemo } from "react";

import { formatEtapaDisplayLabel } from "../utils/etapaLabels";

const PIPE_STAGE_CONFIG = [
  { stageId: "C26:NEW", phaseKey: "LEAD", phaseLabel: "Lead", color: "#378ADD" },
  { stageId: "C26:EXECUTING", phaseKey: "ENTREVISTA", phaseLabel: "Entrevista", color: "#1D9E75", splitByEtapa: true },
  { stageId: "C26:UC_300GZF", phaseKey: "STANDBY", phaseLabel: "Standby", color: "#BA7517", splitByEtapa: true },
  { stageId: "LOSE", phaseKey: "DESCARTE", phaseLabel: "Descarte", color: "#E24B4A" },
  { stageId: "C26:LOSE", phaseKey: "DESCARTE", phaseLabel: "Descarte", color: "#E24B4A" },
];

const PIPE_PHASE_BY_STAGE_ID = PIPE_STAGE_CONFIG.reduce((acc, item) => {
  acc[item.stageId] = item;
  return acc;
}, {});

const PIPE_PHASE_ORDER = ["LEAD", "ENTREVISTA", "STANDBY", "DESCARTE"];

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

const PIPE_PHASE_BY_KEY = PIPE_STAGE_CONFIG.reduce((acc, item) => {
  if (!acc[item.phaseKey]) acc[item.phaseKey] = item;
  return acc;
}, {});

function resolvePhaseConfig(stageId) {
  const normalized = String(stageId).trim();
  if (!normalized) return null;
  const prefixed = normalized.startsWith("C26:") ? normalized : `C26:${normalized}`;
  return PIPE_PHASE_BY_STAGE_ID[normalized] || PIPE_PHASE_BY_STAGE_ID[prefixed] || null;
}

function getStageId(deal) {
  return deal?.stagE_ID ?? deal?.stageid ?? deal?.stageId ?? deal?.stageID ?? deal?.STAGE_ID ?? "";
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

function resolveEtapaLabel(value) {
  const normalized = String(value || "").trim();
  if (!normalized) return "";
  return formatEtapaDisplayLabel(ETAPA_LABEL_BY_ID[normalized] || normalized);
}

function getEtapaValue(deal) {
  const etapaIdOrLabel =
    getDisplayValue(deal?.UF_CRM_1777404591) ||
    getDisplayValue(deal?.uF_CRM_1777404591);

  return resolveEtapaLabel(etapaIdOrLabel) || "Nao informado";
}

export function useGraficoPipe(negocios) {
  return useMemo(() => {
    const map = {};
    const splitKeysByPhase = {};

    PIPE_PHASE_ORDER.forEach((phaseKey) => {
      const phaseConfig = PIPE_PHASE_BY_KEY[phaseKey];
      if (!phaseConfig) return;

      if (phaseConfig.splitByEtapa) {
        splitKeysByPhase[phaseKey] = [];
        return;
      }

      map[phaseKey] = {
        key: phaseKey,
        label: phaseConfig.phaseLabel,
        fullLabel: phaseConfig.phaseLabel,
        phaseKey,
        phaseLabel: phaseConfig.phaseLabel,
        color: phaseConfig.color,
        qty: 0,
        total: 0,
        rows: [],
      };
    });

    (negocios || []).forEach(n => {
      const phaseConfig = resolvePhaseConfig(getStageId(n));
      if (!phaseConfig) return;

      const shouldSplitByEtapa = Boolean(phaseConfig.splitByEtapa);
      const etapaLabel = shouldSplitByEtapa ? getEtapaValue(n) : phaseConfig.phaseLabel;

      const key = shouldSplitByEtapa ? `${phaseConfig.phaseKey}::${etapaLabel}` : phaseConfig.phaseKey;

      if (!map[key]) {
        map[key] = {
          key,
          label: etapaLabel,
          fullLabel: etapaLabel,
          phaseKey: phaseConfig.phaseKey,
          phaseLabel: phaseConfig.phaseLabel,
          color: phaseConfig.color,
          qty: 0,
          total: 0,
          rows: [],
        };
      }

      if (shouldSplitByEtapa && !splitKeysByPhase[phaseConfig.phaseKey].includes(key)) {
        splitKeysByPhase[phaseConfig.phaseKey].push(key);
      }

      map[key].qty += 1;
      const v = parseFloat(n.opportunity);
      map[key].total += isNaN(v) ? 0 : v;
      map[key].rows.push(n);
    });

    const orderedKeys = [];
    PIPE_PHASE_ORDER.forEach((phaseKey) => {
      const phaseConfig = PIPE_PHASE_BY_KEY[phaseKey];
      if (!phaseConfig) return;

      if (phaseConfig.splitByEtapa) {
        (splitKeysByPhase[phaseKey] || [])
          .sort((a, b) => map[a].label.localeCompare(map[b].label, "pt-BR"))
          .forEach((key) => {
            if (!orderedKeys.includes(key)) orderedKeys.push(key);
          });
        return;
      }

      if (!orderedKeys.includes(phaseKey)) orderedKeys.push(phaseKey);
    });

    return orderedKeys.map(key => {
      const item = map[key];

      return {
        key,
        label: item?.label || key,
        fullLabel: item?.fullLabel || item?.label || key,
        phaseKey: item?.phaseKey || "",
        phaseLabel: item?.phaseLabel || "",
        color: item?.color || "#378ADD",
        fill: item?.color || "#378ADD",
        qty: item?.qty || 0,
        total: item?.total || 0,
        rows: item?.rows || [],
        descarte: item?.phaseKey === "DESCARTE",
      };
    });
  }, [negocios]);
}
