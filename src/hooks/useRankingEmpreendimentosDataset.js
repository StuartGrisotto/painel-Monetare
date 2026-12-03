import { useMemo } from "react";

const EMPREENDIMENTO_LABEL_BY_ID = {
  "1136": "JARDIM BY PALME",
  "1138": "MAESTRO",
  "1148": "LE JARDIN",
  "1152": "LODGE",
  "1154": "URBAN GARDEN",
  "1156": "BE GREAT",
  "1158": "BOSQUE DOS BURITIS",
  "1160": "METROPOLITAN BUENO",
  "1162": "WISH 675",
  "1164": "CASA 35",
  "1166": "COPAS DO BOSQUE",
  "1250": "ARTE SQUARE HOME",
  "1262": "RESERVA ALTO DA GLORIA",
};

function parseOpportunityValue(rawValue) {
  if (typeof rawValue === "number") return Number.isFinite(rawValue) ? rawValue : 0;
  const text = String(rawValue ?? "").trim();
  if (!text) return 0;

  const normalized = text.replace(/[R$\s]/g, "").replace(/\./g, "").replace(",", ".");
  const parsed = Number(normalized);
  if (Number.isFinite(parsed)) return parsed;

  const fallback = parseFloat(String(rawValue).replace(/[^\d.-]/g, ""));
  return Number.isFinite(fallback) ? fallback : 0;
}

function getEmpreendimentoLabel(deal) {
  const candidates = [
    deal?.empreendimento,
    deal?.empreendimentoNome,
    deal?.nomeEmpreendimento,
    deal?.nomE_EMPREENDIMENTO,
    deal?.nameEmpreendimento,
    deal?.empreendimento_name,
    deal?.uF_CRM_EMPREENDIMENTO,
    deal?.UF_CRM_EMPREENDIMENTO,
    deal?.uF_CRM_1742993325,
    deal?.UF_CRM_1742993325,
  ];

  for (const candidate of candidates) {
    if (candidate == null) continue;
    const value = String(candidate).trim();
    if (value) return value;
  }

  return "";
}

function getEmpreendimentoIdBitrix(deal) {
  const candidates = [
    deal?.__empreendimentoIdBitrix,
    deal?.idBitrix,
    deal?.ID_Bitrix,
    deal?.idEmpreendimento,
    deal?.iD_EMPREENDIMENTO,
    deal?.codEmpreendimento,
    deal?.codigoEmpreendimento,
  ];
  for (const candidate of candidates) {
    if (candidate == null) continue;
    const value = String(candidate).trim();
    if (value) return value;
  }
  return "";
}

function getEmpreendimentoDisplayName(empreendimentoId, deal) {
  const mapped = EMPREENDIMENTO_LABEL_BY_ID[String(empreendimentoId || "").trim()];
  if (mapped) return mapped;
  return getEmpreendimentoLabel(deal) || String(empreendimentoId || "").trim();
}

export function useRankingEmpreendimentosDataset(negocios) {
  return useMemo(() => {
    const grouped = (Array.isArray(negocios) ? negocios : []).reduce((acc, deal) => {
      const empreendimentoId = getEmpreendimentoIdBitrix(deal);
      if (!empreendimentoId) return acc;

      const nomeEmpreendimento = getEmpreendimentoDisplayName(empreendimentoId, deal);
      const full = nomeEmpreendimento ? `${empreendimentoId} - ${nomeEmpreendimento}` : empreendimentoId;

      if (!acc[empreendimentoId]) {
        acc[empreendimentoId] = {
          id: empreendimentoId,
          nome: nomeEmpreendimento || empreendimentoId,
          full,
          qtd: 0,
          valor: 0,
        };
      }

      acc[empreendimentoId].qtd += 1;
      acc[empreendimentoId].valor += parseOpportunityValue(deal?.opportunity);
      return acc;
    }, {});

    return Object.values(grouped)
      .sort((a, b) => (b.valor - a.valor) || (b.qtd - a.qtd) || a.full.localeCompare(b.full, "pt-BR"))
      .slice(0, 10)
      .map((row) => ({
        id: row.id,
        name: row.nome.length > 42 ? `${row.nome.slice(0, 42)}...` : row.nome,
        full: row.full,
        value: Number(row.valor) || 0,
        count: Number(row.qtd) || 0,
      }));
  }, [negocios]);
}
