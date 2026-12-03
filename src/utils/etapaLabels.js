export const ETAPA_LABEL_BY_ID = {
  "1192": "00.1 - Contato IA Realizado",
  "1194": "01.1 - 1º Contato Sem Retorno",
  "1196": "01.2 - 2º Contato Sem Retorno",
  "1198": "01.3 - 3º Contato Sem Retorno",
  "1200": "01.4 - Simulação em Analise",
  "1202": "01.5 - Aguardando Docs",
  "1204": "02.1 - Decidindo Fin/Quitar",
  "1206": "02.2 - Aguardando Habite-se",
  "1208": "02.3 - Venda da Unidade",
  "1210": "02.4 - Aguardando, Aprovado em outra IF",
  "1238": "02.5 - Restrição no CPF",
  "1246": "02.6 - Pretende vender",
  "1248": "02.7 - Vai Quitar",
  "1212": "09 - Cancelado/ Desistência",
  "1214": "09.1 - Quitar a vista",
  "1242": "09.10 - Fazer Sessão de Direito - Transferência de Imóvel",
  "1218": "09.11 - Sem Retorno",
  "1220": "09.12 - Outros Motivos",
  "1244": "09.13 - Quitado",
  "1224": "09.3 - Fechou com Outro Correspondente",
  "1226": "09.4 - Unid. Vendida",
  "1228": "09.5 - Parcela de Financiamento Maior do que da Construtora",
  "1230": "09.6 - Esperar Habite-se",
  "1232": "09.7 - Renda Estrangeira",
  "1236": "09.9 - Não Quer Financiar Com o BRB",
  "1234": "9.8 - Renda Não Comporta",
  "1240": "Negócio Fechado",
  "1258": "02.3 - Sem retorno"
};

export function stripEtapaNumberPrefix(value) {
  const label = String(value ?? "").trim();
  return label.replace(/^\d+(?:\.\d+)*\s*-\s*/, "").trim();
}

export function formatEtapaDisplayLabel(value, fallback = "") {
  const cleaned = stripEtapaNumberPrefix(value);
  return cleaned || fallback;
}

export function resolveEtapaDisplayLabel(value, fallback = "") {
  const normalized = String(value ?? "").trim();
  if (!normalized) return fallback;
  return formatEtapaDisplayLabel(ETAPA_LABEL_BY_ID[normalized] || normalized, fallback);
}
