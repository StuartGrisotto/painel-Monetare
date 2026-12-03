import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import {
  BarChart, ComposedChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, Line, CartesianGrid, Customized,
  PieChart, Pie,LabelList ,
} from "recharts";
import { Card, SectionHeader, Badge, Avatar, PageWrapper, Select } from "../components/shared";
import { kpiCards, monthlyRevenue, saleReport, recentActivities, 
  rentalApplications,emAndamentoGauge,descartePorMotivo, 
  unidadesFinalizacao,pipeOperacional 
} from "../data/mockData";
import { useNegociosGeral } from "../hooks/useNegociosGeral";
import { useKpiAbertura } from "../hooks/useKpiAbertura";
import { useKpiEmAndamento } from "../hooks/useKpiEmAndamento";
import { useKpiAprovado } from "../hooks/useKpiAprovado";
import { useKpiEmitido } from "../hooks/useKpiEmitido";
import { useKpiDescartes } from "../hooks/useKpiDescartes";
import { useGraficoBancos } from "../hooks/useGraficoBancos";
import { useGraficoPipe } from "../hooks/useGraficoPipe";
import { useGraficoPipeOperacional } from "../hooks/useGraficoPipeOperacional";
import { useGraficoDescarte } from "../hooks/useGraficoDescarte";
import { useTabelaClientes } from "../hooks/useTabelaClientes";
import { useRankingEmpreendimentosDataset } from "../hooks/useRankingEmpreendimentosDataset";
import { useIsMobile } from "../hooks/useIsMobile";
import RankingEmpreendimentosCard from "../components/dashboard/RankingEmpreendimentosCard";
import GoogleGoiasMapCard from "../components/dashboard/GoogleGoiasMapCard";
import { resolveEtapaDisplayLabel } from "../utils/etapaLabels";
import { ReactComponent as QuitadoIcon } from "../assets/icons/quitado.svg";
import { ReactComponent as EmAndamentoIcon } from "../assets/icons/em-andamento.svg";
import { ReactComponent as AprovadoIcon } from "../assets/icons/aprovado.svg";
import { ReactComponent as AberturaIcon } from "../assets/icons/abertura.svg";
import { ReactComponent as DescartadosIcon } from "../assets/icons/descartados.svg";
import { ReactComponent as EmitidoIcon } from "../assets/icons/emitido.svg";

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
  {stageId: "NEW", label: "Análise de crédito"},
  {stageId: "PREPAYMENT_INVOICE", label: "Montagem de dossiê"},
  {stageId: "UC_B7JG7I", label: "Assinatura"},
  {stageId: "EXECUTING", label: "Análise jurídica"},
];

const PIPE_STAGE_LABEL_BY_ID = PIPE_STAGE_CONFIG.reduce((acc, item) => {
  acc[item.stageId] = item.label;
  return acc;
}, {});

const moneyFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const compactNumber = new Intl.NumberFormat("pt-BR", {
  notation: "compact",
  compactDisplay: "short",
  maximumFractionDigits: 1,
});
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
const GOOGLE_MAPS_API_KEY = String(
  process.env.REACT_APP_GOOGLE_MAPS_API_KEY ||
    process.env.REACT_APP_API_GOOGLE_MAPS_KEY ||
    process.env.VITE_API_GOOGLE_MAPS_KEY ||
    ""
).trim();
const GOOGLE_MAPS_MAP_ID = "DEMO_MAP_ID";

const GO_TEST_MARKERS_LATLNG_EXAMPLE = [
  { id: "go-001", label: "BE GREAT", lat: -16.722519848486016, lng: -49.272636528662005, color: "#10B981" },
  { id: "go-002", label: "BOSQUE DOS BURITIS", lat: -16.68188813445387, lng: -49.26156399460007, color: "#10B981" },
  { id: "go-003", label: "CASA 35", lat: -15.838180239620813, lng: -48.03906859999946, color: "#10B981" },
  { id: "go-004", label: "COPAS DO BOSQUE", lat: -16.681798954697317, lng: -49.264019910031365, color: "#10B981" },
  { id: "go-005", label: "JARDIM BY PALME", lat: -16.708627855756074, lng: -49.280045046924606, color: "#10B981" },
  { id: "go-006", label: "LE JARDIN", lat: -16.344743406859163, lng: -48.93774416404173, color: "#10B981" },
  { id: "go-007", label: "LODGE", lat: -16.705642772262173, lng: -49.27178503347174, color: "#10B981" },
  { id: "go-008", label: "MAESTRO", lat: -16.689066363696085, lng: -49.267195117578375, color: "#10B981" },
  { id: "go-009", label: "METROPOLITAN BUENO", lat: -16.717669143181727, lng: -49.26508129431766, color: "#10B981" },
  { id: "go-010", label: "URBAN GARDEN", lat: -16.69096755284288, lng: -49.2828960005547, color: "#10B981" },
  { id: "go-011", label: "WISH 675", lat: -23.624487462489434, lng: -46.63418967866827, color: "#10B981" },
];

function formatYAxisCompact(value) {
  return compactNumber.format(Number(value) || 0);
}

function resolveStageLabel(stageId) {
  if (!stageId) return "";
  const normalized = String(stageId).trim();
  const prefixed = normalized.startsWith("C26:") ? normalized : `C26:${normalized}`;
  return PIPE_STAGE_LABEL_BY_ID[normalized] || PIPE_STAGE_LABEL_BY_ID[prefixed] || normalized;
}

function formatDealDate(value) {
  if (!value) return "-";
  const raw = String(value).trim();
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString("pt-BR");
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

function getEmpreendimentoDisplayName(empreendimentoId, deal) {
  const mapped = EMPREENDIMENTO_LABEL_BY_ID[String(empreendimentoId || "").trim()];
  if (mapped) return mapped;
  return getEmpreendimentoLabel(deal) || String(empreendimentoId || "").trim();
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

function parseOpportunityValue(rawValue) {
  if (typeof rawValue === "number") return Number.isFinite(rawValue) ? rawValue : 0;
  const text = String(rawValue ?? "").trim();
  if (!text) return 0;

  const normalized = text
    .replace(/[R$\s]/g, "")
    .replace(/\./g, "")
    .replace(",", ".");

  const parsed = Number(normalized);
  if (Number.isFinite(parsed)) return parsed;

  const fallback = parseFloat(String(rawValue).replace(/[^\d.-]/g, ""));
  return Number.isFinite(fallback) ? fallback : 0;
}

function normalizeFilterKey(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function getAnalistaLabel(deal) {
  const candidates = [
    deal?.analista,
    deal?.Analista,
    deal?.analyst,
    deal?.analistaNome,
    deal?.nomE_ANALISTA,
    deal?.nomeAnalista,
    deal?.uF_CRM_ANALISTA,
    deal?.UF_CRM_ANALISTA,
  ];

  for (const candidate of candidates) {
    if (candidate == null) continue;

    if (typeof candidate === "string") {
      const value = candidate.trim();
      if (value) return value;
      continue;
    }

    if (typeof candidate === "object") {
      const objectValue =
        candidate.name ??
        candidate.NAME ??
        candidate.label ??
        candidate.LABEL ??
        Object.values(candidate).find((v) => v != null && String(v).trim());

      if (objectValue != null) {
        const value = String(objectValue).trim();
        if (value) return value;
      }
      continue;
    }

    const value = String(candidate).trim();
    if (value) return value;
  }

  return "";
}

function parseDateFromDeal(value) {
  if (!value) return null;
  const parsed = new Date(String(value).trim());
  if (Number.isNaN(parsed.getTime())) return null;
  parsed.setHours(0, 0, 0, 0);
  return parsed;
}

function parseDateInput(value) {
  const text = String(value || "").trim();
  if (!text) return null;
  const parsed = new Date(`${text}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  parsed.setHours(0, 0, 0, 0);
  return parsed;
}

function formatDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function RankingEmpreendimentoVerticalLabel(props) {
  const { x, y, width, height, value, parentViewBox, index } = props;
  const xx = Number(x);
  const yy = Number(y);
  const ww = Number(width);
  const hh = Number(height);

  if (![xx, yy, ww, hh].every(Number.isFinite)) return null;
  if (ww <= 0 || hh <= 0) return null;

  const cx = xx + ww / 2;
  const centerPlotY =
    parentViewBox &&
    Number.isFinite(Number(parentViewBox.y)) &&
    Number.isFinite(Number(parentViewBox.height))
      ? Number(parentViewBox.y) + Number(parentViewBox.height) / 2
      : yy + hh / 2;
  const verticalOffset = Number(index) === 0 ? 0 : -70;
  const cy = centerPlotY + verticalOffset;
  const label = String(value ?? "").replace(/[\r\n]+/g, " ");
  if (!label) return null;

  const sharedTextProps = {
    fontSize: "14",
    fontWeight: 550,
    textAnchor: "middle",
    dominantBaseline: "middle",
    style: { userSelect: "none" },
  };

  return (
    <g>
      <text
        {...sharedTextProps}
        x={cx}
        y={cy}
        transform={`rotate(-90 ${cx} ${cy})`}
        fill="rgba(0,0,0,0.5)"
      >
        {label}
      </text>

      <svg x={xx} y={yy} width={ww} height={hh} style={{ overflow: "hidden" }}>
        <text
          {...sharedTextProps}
          x={cx - xx}
          y={cy - yy}
          transform={`rotate(-90 ${cx - xx} ${cy - yy})`}
          fill="#FFFFFF"
        >
          {label}
        </text>
      </svg>
    </g>
  );
}

function RankingEmpreendimentosBars({ dataset, height = 300, showProposalCountLine = true }) {
  const chartData = Array.isArray(dataset)
    ? dataset.map((item) => ({
        ...item,
        value: Number(item?.value) || 0,
        count: Number(item?.count) || 0,
      }))
    : [];

  if (!chartData.length) {
    return (
      <Card style={{ minWidth: 600 }} padding="20px 20px 14px">
        <SectionHeader title="Ranking por Empreendimento" />
        <div style={{ padding: "30px 8px 24px", color: "var(--text-muted)", fontSize: 13 }}>
          Sem dados de empreendimento para exibir no momento.
        </div>
      </Card>
    );
  }

  return (
    <Card style={{ minWidth: 600 }} padding="20px 20px 14px">
      <SectionHeader title="Ranking por Empreendimento" />
      <div style={{ height, marginTop: 2 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 24, right: 18, left: 8, bottom: 12 }} barCategoryGap="30%">
            <XAxis
              dataKey="name"
              tick={false}
              axisLine={{ stroke: "rgba(2,6,23,0.45)" }}
              tickLine={{ stroke: "rgba(2,6,23,0.45)" }}
              interval={0}
            />
            <YAxis
              tick={{ fill: "rgba(2,6,23,0.75)", fontSize: 12, fontWeight: 500 }}
              tickFormatter={(v) => formatYAxisCompact(Number(v))}
              axisLine={{ stroke: "rgba(2,6,23,0.45)" }}
              tickLine={{ stroke: "rgba(2,6,23,0.45)" }}
            />
            {showProposalCountLine ? <YAxis yAxisId="countAxis" orientation="right" hide allowDecimals={false} /> : null}
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const row = payload[0]?.payload || {};
                return (
                  <div style={{ background: "white", border: "1px solid #d1d5db", padding: "10px 12px", minWidth: 220 }}>
                    <div style={{ fontSize: 11, color: "#111827", marginBottom: 6, fontWeight: 600 }}>
                      {row.full || row.name || "-"}
                    </div>
                    <div style={{ fontSize: 13, color: "#2C96FF", marginBottom: 4 }}>
                      Valor : {moneyFormatter.format(Number(row.value) || 0)}
                    </div>
                    <div style={{ fontSize: 12, color: "#003A5D", fontWeight: 600 }}>
                      Qtd : {Number(row.count || 0).toLocaleString("pt-BR")} propostas
                    </div>
                  </div>
                );
              }}
            />
            <Bar dataKey="value" fill="#2C96FF" barSize={84} isAnimationActive={false} radius={[8, 8, 0, 0]}>
              <LabelList dataKey="name" content={RankingEmpreendimentoVerticalLabel} />
            </Bar>
            {showProposalCountLine ? (
              <Line
                yAxisId="countAxis"
                type="linear"
                dataKey="count"
                stroke="#003A5D"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
                connectNulls
                isAnimationActive={false}
              />
            ) : null}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}


function getFieldValue(row, fieldKey) {
  if (!row || !fieldKey) return undefined;
  if (Array.isArray(fieldKey)) {
    for (const key of fieldKey) {
      const value = row?.[key];
      if (value !== undefined && value !== null) return value;
    }
    return undefined;
  }
  return row?.[fieldKey];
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

function getEtapaValue(row, fallback = "-") {
  const etapa = getDisplayValue(row?.UF_CRM_1777404591) || getDisplayValue(row?.uF_CRM_1777404591);
  return resolveEtapaDisplayLabel(etapa, fallback);
}

const FUNNEL_STAGE_CONFIG = [
  { key: "UC_6AAQ9Q", label: "Novas propostas" },
  { key: "C26:UC_ZP9AI2", label: "Novas propostas" },
  { key: "UC_5NN4RE", label: "Checklist" },
  { key: "UC_JJV3IE", label: "Standby" },
  { key: "NEW", label: "Análise de crédito" },
  { key: "PREPARATION", label: "Análise de garantia" },
  { key: "PREPAYMENT_INVOICE", label: "Montagem de dossiê" },
  { key: "EXECUTING", label: "Análise jurídica" },
  { key: "FINAL_INVOICE", label: "Emissão de contrato" },
  { key: "UC_B7JG7I", label: "Assinatura" },
  { key: "UC_PZ1IF9", label: "Registro" },
  { key: "UC_9NOKGC", label: "Liberação de recurso" },
];

const FUNNEL_STAGE_LABEL_BY_ID = FUNNEL_STAGE_CONFIG.reduce((acc, item) => {
  acc[item.key] = item.label;
  return acc;
}, {});

function getDealStageId(deal) {
  return deal?.stagE_ID ?? deal?.stageid ?? deal?.stageId ?? deal?.stageID ?? deal?.STAGE_ID ?? "";
}

function resolveFunnelStageLabel(stageId) {
  const normalized = String(stageId || "").trim();
  if (!normalized) return null;
  return FUNNEL_STAGE_LABEL_BY_ID[normalized] || null;
}

function resolveBankLabel(value) {
  const bank = String(value || "").trim();
  return bank || "Outros";
}

function KPICard({
  icon,
  label,
  value,
  qty,
  delta,
  rows = [],
  loading = false,
  sheetTitle = "Propostas",
  dateField = "datE_MODIFY",
  iconBoxStyle = {},
}) {
  const [showSheet, setShowSheet] = useState(false);
  const mappedRows = useMemo(
    () =>
      [...rows]
        .sort((a, b) =>
          resolveStageLabel(a?.stagE_ID || "").localeCompare(resolveStageLabel(b?.stagE_ID || ""), "pt-BR")
        )
        .map((row, index) => ({
          id: row.id || `${label}-${row.title || "sem-titulo"}-${index}`,
          title: row.title || "-",
          stageLabel: resolveStageLabel(row.stagE_ID || ""),
          etapa: getEtapaValue(row),
          dateValue: formatDealDate(getFieldValue(row, dateField)),
        })),
    [rows, label, dateField]
  );
  const hasRows = mappedRows.length > 0;
  const handleValueCommand = () => {
    if (loading || !hasRows) return;
    setShowSheet((prev) => !prev);
  };

  return (
    <Card style={{}}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ background: "var(--blue-light)", borderRadius: 8, padding: "6px 8px", fontSize: 16, ...iconBoxStyle }}>{icon}</span>
          <span style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500 }}>{label}</span>
        </div>
        {delta ? (
          <span style={{
            fontSize: 11,
            fontWeight: 700,
            color: "var(--text-secondary)",
            border: "1px solid var(--border-light)",
            borderRadius: 20,
            padding: "2px 8px",
          }}>
            {delta}
          </span>
        ) : null}
      </div>

      {/* Valor principal */}
      <div
        onClick={handleValueCommand}
        title={hasRows ? "Clique para abrir/fechar a planilha" : "Sem propostas para exibir"}
        style={{
          fontSize: 20,
          fontWeight: 700,
          color: "var(--text-primary)",
          lineHeight: 1,
          cursor: loading || !hasRows ? "default" : "pointer",
          userSelect: "none",
        }}
      >
        {value}
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: "var(--border-light)", margin: "6px 0" }} />

      {/* Footer: quantidade */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 2 }}>Quantidade</div>
          <div style={{ fontSize: 12, fontWeight: 700, color: "var(--blue)" }}>{qty}</div>
        </div>
      </div>

      {showSheet && (
        <div style={{ marginTop: 10, border: "1px solid var(--border-light)", borderRadius: 8, overflow: "hidden" }}>
          <div style={{ padding: "8px 10px", borderBottom: "1px solid var(--border-light)", fontSize: 11, fontWeight: 700, color: "var(--text-secondary)" }}>
            {sheetTitle}
          </div>
          <div style={{ maxHeight: 180, overflowY: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f8fafc" }}>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Title</th>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Status</th>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Etapa</th>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Data</th>
                </tr>
              </thead>
              <tbody>
                {mappedRows.map((row) => (
                  <tr key={row.id} style={{ borderTop: "1px solid var(--border-light)" }}>
                    <td style={{ padding: "8px 10px", fontSize: 11, color: "var(--text-primary)" }}>{row.title}</td>
                    <td style={{ padding: "8px 10px", fontSize: 11, color: "var(--text-secondary)" }}>{row.stageLabel}</td>
                    <td style={{ padding: "8px 10px", fontSize: 11, color: "var(--text-secondary)" }}>{row.etapa}</td>
                    <td style={{ padding: "8px 10px", fontSize: 11, color: "var(--text-secondary)" }}>{row.dateValue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Card>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#1e293b", color: "white", borderRadius: 8, padding: "8px 12px", fontSize: 12 }}>
      <div style={{ fontWeight: 600 }}>{label} 2024</div>
      <div>${(payload[0].value * 70).toLocaleString()}</div>
    </div>
  );
};
function GaugeCard({ percent, percentLabel, value, count, rows = [], loading = false, dateField = "datE_MODIFY" }) {
  const [showSheet, setShowSheet] = useState(false);
  const mappedRows = useMemo(
    () =>
      [...rows]
        .sort((a, b) =>
          resolveStageLabel(a?.stagE_ID || "").localeCompare(resolveStageLabel(b?.stagE_ID || ""), "pt-BR")
        )
        .map((row, index) => ({
          id: row.id || `${row.title || "sem-titulo"}-${index}`,
          title: row.title || "-",
          stageLabel: resolveStageLabel(row.stagE_ID || ""),
          etapa: getEtapaValue(row),
          dateValue: formatDealDate(getFieldValue(row, dateField)),
        })),
    [rows, dateField]
  );
  const hasRows = mappedRows.length > 0;
  const handleValueCommand = () => {
    if (loading || !hasRows) return;
    setShowSheet((prev) => !prev);
  };

  const safePercent = Math.max(0, Math.min(100, Number(percent) || 0));
  const displayPercent = percentLabel || `${safePercent.toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}%`;

  return (
    <Card style={{}} padding="14px 24px 12px">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 2 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ background: "var(--blue-light)", borderRadius: 8, padding: "6px 8px", fontSize: 16, color: "var(--blue)" }}>
            <EmAndamentoIcon style={{ width: 16, height: 16, display: "block" }} />
          </span>
          <span style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500 }}>Em andamento</span>
        </div>

      </div>

      <div style={{ display: "flex", justifyContent: "center", margin: "-2px 0 0" }}>
        <svg width="130" height="66" viewBox="0 0 130 72" style={{ display: "block" }}>
         {/* Trilha */}
<path
  d="M 10 70 A 55 55 0 0 1 120 70"
  fill="none" stroke="#dbeafe" strokeWidth="18" strokeLinecap="round"
/>
{/* Progresso */}
<path
  d="M 10 70 A 55 55 0 0 1 120 70"
  fill="none" stroke="#003a5d" strokeWidth="18" strokeLinecap="round"
  strokeDasharray={`${(safePercent / 100) * 172} 172`}
/>
          {/* Texto % */}
          <text x="65" y="62" textAnchor="middle" fontSize="18" fontWeight="700" fill="#003a5d">
            {displayPercent}
          </text>
        </svg>
      </div>

      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 8, marginTop: -2 }}>
        <span
          onClick={handleValueCommand}
          title={hasRows ? "Clique para abrir/fechar a planilha" : "Sem propostas para exibir"}
          style={{ fontSize: 20, fontWeight: 700, color: "#000", cursor: loading || !hasRows ? "default" : "pointer", userSelect: "none" }}
        >
          {value}
        </span>
        <span style={{
          background: "var(--border)", color: "var(--text-secondary)",
          borderRadius: 4, padding: "1px 6px", fontSize: 11, fontWeight: 600,
        }}>{count}</span>
      </div>

      {showSheet && (
        <div style={{ marginTop: 10, border: "1px solid var(--border-light)", borderRadius: 8, overflow: "hidden" }}>
          <div style={{ padding: "8px 10px", borderBottom: "1px solid var(--border-light)", fontSize: 11, fontWeight: 700, color: "var(--text-secondary)" }}>
            Propostas em andamento
          </div>
          <div style={{ maxHeight: 180, overflowY: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f8fafc" }}>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Title</th>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Status</th>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Etapa</th>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Data</th>
                </tr>
              </thead>
              <tbody>
                {mappedRows.map((row) => (
                  <tr key={row.id} style={{ borderTop: "1px solid var(--border-light)" }}>
                    <td style={{ padding: "8px 10px", fontSize: 11, color: "var(--text-primary)" }}>{row.title}</td>
                    <td style={{ padding: "8px 10px", fontSize: 11, color: "var(--text-secondary)" }}>{row.stageLabel}</td>
                    <td style={{ padding: "8px 10px", fontSize: 11, color: "var(--text-secondary)" }}>{row.etapa}</td>
                    <td style={{ padding: "8px 10px", fontSize: 11, color: "var(--text-secondary)" }}>{row.dateValue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Card>
  );
}

function FunnelChart({ data, rows = [], loading = false }) {
  const [selectedStage, setSelectedStage] = useState(null);
  const fmt = v => {
    if (v >= 1000000) return `R$ ${(v / 1000000).toFixed(1)} mi`;
    if (v >= 1000)    return `R$ ${(v / 1000).toFixed(1)} mil`;
    return `R$ 0,00`;
  };

  const total = data.length;
  const filteredRows = useMemo(
    () =>
      selectedStage
        ? [...rows]
            .filter((row) => resolveFunnelStageLabel(getDealStageId(row)) === selectedStage)
            .sort((a, b) => (a?.title || "").localeCompare(b?.title || "", "pt-BR"))
            .map((row, index) => ({
              id: row.id || `${selectedStage}-${row.title || "sem-titulo"}-${index}`,
              title: row.title || "-",
              stageLabel: resolveFunnelStageLabel(getDealStageId(row)),
              dateValue: formatDealDate(getFieldValue(row, ["datE_MODIFY", "datE_CREATE"])),
            }))
        : [],
    [rows, selectedStage]
  );

  const handleStageCommand = (item) => {
    if (loading || Number(item?.qty || 0) <= 0) return;
    setSelectedStage((prev) => (prev === item.fase ? null : item.fase));
  };

  return (
    <Card>
      <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>PIPE Operacional</div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
        {data.map((item, i) => {
          const topW     = 100 - (i / total) * 68;
          const botW     = 100 - ((i + 1) / total) * 68;
          const t        = i / (total - 1);
          const r        = Math.round(0   + 179 * t);
          const g        = Math.round(58  + 154 * t);
          const b        = Math.round(93  + 139 * t);
          const color    = `rgb(${r},${g},${b})`;
          const leftClip  = ((topW - botW) / 2 / topW) * 100;
          const rightClip = 100 - leftClip;

          return (
            <div key={item.fase}
              title={
                Number(item?.qty || 0) > 0
                  ? `${item.fase}: ${fmt(item.total)} | ${item.qty} - Clique para abrir/fechar a planilha`
                  : `${item.fase}: ${fmt(item.total)} | ${item.qty}`
              }
              onClick={() => handleStageCommand(item)}
              style={{
                width: `${topW}%`, height: 40, background: color,
                clipPath: `polygon(${leftClip.toFixed(1)}% 100%, ${rightClip.toFixed(1)}% 100%, 100% 0%, 0% 0%)`,
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: loading || Number(item?.qty || 0) <= 0 ? "default" : "pointer",
                transition: "filter 0.15s",
              }}
              onMouseEnter={e => e.currentTarget.style.filter = "brightness(1.12)"}
              onMouseLeave={e => e.currentTarget.style.filter = "none"}
            >
              <span style={{
                fontSize: 11, fontWeight: 600, color: "#FFFFFF",
                whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                maxWidth: "90%", userSelect: "none",
                textShadow: "0 1px 2px rgba(0,0,0,0.25)",
              }}>
                  {item.fase} - {fmt(item.total)} | {item.qty}
              </span>
            </div>
          );
        })}
      </div>

      {selectedStage && filteredRows.length > 0 && (
        <div style={{ marginTop: 10, border: "1px solid var(--border-light)", borderRadius: 8, overflow: "hidden" }}>
          <div style={{ padding: "8px 10px", borderBottom: "1px solid var(--border-light)", fontSize: 11, fontWeight: 700, color: "var(--text-secondary)" }}>
            Etapa: {selectedStage}
          </div>
          <div style={{ maxHeight: 180, overflowY: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f8fafc" }}>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Title</th>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Etapa</th>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Data</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row) => (
                  <tr key={row.id} style={{ borderTop: "1px solid var(--border-light)" }}>
                    <td style={{ padding: "8px 10px", fontSize: 11, color: "var(--text-primary)" }}>{row.title}</td>
                    <td style={{ padding: "8px 10px", fontSize: 11, color: "var(--text-secondary)" }}>{row.stageLabel}</td>
                    <td style={{ padding: "8px 10px", fontSize: 11, color: "var(--text-secondary)" }}>{row.dateValue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Card>
  );
}

function DonutBancos({ data, rows = [], loading = false }) {
  const isMobile = useIsMobile();
  const [active, setActive] = useState(null);
  const [selectedBank, setSelectedBank] = useState(null);
  const total = data.reduce((s, d) => s + d.qty, 0);
  const item  = active ?? data[0];
  const filteredRows = useMemo(
    () =>
      selectedBank
        ? [...rows]
            .filter((row) => resolveBankLabel(row?.instituicaoFinanceira) === selectedBank)
            .sort((a, b) => (a?.title || "").localeCompare(b?.title || "", "pt-BR"))
            .map((row, index) => ({
              id: row.id || `${selectedBank}-${row.title || "sem-titulo"}-${index}`,
              title: row.title || "-",
              stageLabel: resolveStageLabel(row?.stagE_ID || ""),
              dateValue: formatDealDate(getFieldValue(row, ["datE_MODIFY", "datE_CREATE"])),
            }))
        : [],
    [rows, selectedBank]
  );

  const handleBankCommand = (bank) => {
    if (loading || Number(bank?.qty || 0) <= 0) return;
    setSelectedBank((prev) => (prev === bank.name ? null : bank.name));
  };

  return (
    <Card style={{ flex: "1 1 320px", minWidth: 0 }}>
      <SectionHeader title="Distribuicao por Banco" />
      <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "stretch" : "center", gap: isMobile ? 14 : 24 }}>

        {/* Donut */}
        <div style={{ position: "relative", flexShrink: 0, alignSelf: "center" }}>
          <PieChart width={isMobile ? 160 : 180} height={isMobile ? 160 : 180}>
            <Pie
              data={data}
              cx={isMobile ? 80 : 90} cy={isMobile ? 80 : 90}
              innerRadius={isMobile ? 48 : 54} outerRadius={isMobile ? 70 : 80}
              dataKey="value"
              paddingAngle={2}
              onMouseEnter={(_, i) => setActive(data[i])}
              onMouseLeave={() => setActive(null)}
            >
              {data.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.color}
                  opacity={active && active.name !== entry.name ? 0.4 : 1}
                  style={{ cursor: "pointer", outline: "none" }}
                />
              ))}
            </Pie>
          </PieChart>

          {/* Centro */}
          <div style={{
            position: "absolute", inset: 0,
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            pointerEvents: "none",
          }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: item?.color }}>
              {item ? Math.round((item.qty / total) * 100) : 0}%
            </div>
            <div style={{ fontSize: 10, color: "var(--text-muted)", textAlign: "center", maxWidth: 60 }}>
              {item?.name}
            </div>
          </div>
        </div>

        {/* Legenda */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
          {data.map(d => (
            <div key={d.name}
              onMouseEnter={() => setActive(d)}
              onMouseLeave={() => setActive(null)}
              onClick={() => handleBankCommand(d)}
              title={
                Number(d?.qty || 0) > 0
                  ? "Clique para abrir/fechar a planilha deste banco"
                  : "Sem propostas para este banco"
              }
              style={{
                display: "flex", alignItems: "center", gap: 8,
                cursor: loading || Number(d?.qty || 0) <= 0 ? "default" : "pointer",
                opacity: active && active.name !== d.name ? 0.4 : 1,
                transition: "opacity 0.15s",
              }}
            >
              <div style={{ width: 8, height: 8, borderRadius: 2, background: d.color, flexShrink: 0 }} />
              <span style={{ fontSize: 12, flex: 1, color: "var(--text-secondary)" }}>{d.name}</span>
              <span style={{ fontSize: 12, fontWeight: 600 }}>{d.qty}</span>
              <span style={{ fontSize: 11, color: "var(--text-muted)", minWidth: 80, textAlign: "right" }}>{d.formatted}</span>
            </div>
          ))}
        </div>

      </div>

      {selectedBank && filteredRows.length > 0 && (
        <div style={{ marginTop: 10, border: "1px solid var(--border-light)", borderRadius: 8, overflow: "hidden" }}>
          <div style={{ padding: "8px 10px", borderBottom: "1px solid var(--border-light)", fontSize: 11, fontWeight: 700, color: "var(--text-secondary)" }}>
            Banco: {selectedBank}
          </div>
          <div style={{ maxHeight: 180, overflowY: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f8fafc" }}>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Title</th>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Status</th>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Data</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row) => (
                  <tr key={row.id} style={{ borderTop: "1px solid var(--border-light)" }}>
                    <td style={{ padding: "8px 10px", fontSize: 11, color: "var(--text-primary)" }}>{row.title}</td>
                    <td style={{ padding: "8px 10px", fontSize: 11, color: "var(--text-secondary)" }}>{row.stageLabel}</td>
                    <td style={{ padding: "8px 10px", fontSize: 11, color: "var(--text-secondary)" }}>{row.dateValue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Card>
  );
}


const LEAD_PHASE_LEGEND = [
  { label: "Lead", color: "#378ADD" },
  { label: "Entrevista", color: "#1D9E75" },
  { label: "Standby", color: "#BA7517" },
  { label: "Descarte", color: "#E24B4A" },
];

function getShortChartLabel(value) {
  const label = String(value || "").trim();
  return label.length > 18 ? `${label.slice(0, 16)}...` : label;
}

function LeadPipeTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  const item = payload[0]?.payload || {};
  return (
    <div
      className="lead-pipe-tooltip"
      style={{
        background: "var(--color-background-primary, #ffffff)",
        border: "1px solid var(--color-border-tertiary, var(--border))",
        borderRadius: 8,
        padding: 10,
        color: "var(--text-primary)",
        fontSize: 12,
        boxShadow: "0 4px 12px rgba(15,23,42,0.08)",
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: 6 }}>{item.fullLabel || item.label}</div>
      <div style={{ color: "var(--text-secondary)" }}>Quantidade: {Number(item.qty || 0).toLocaleString("pt-BR")}</div>
      <div style={{ color: "var(--text-secondary)" }}>Fase: {item.phaseLabel || "-"}</div>
    </div>
  );
}

function LeadPipeXAxisTick({ x, y, payload, data }) {
  const item = (data || []).find((entry) => entry.key === payload?.value);
  const label = getShortChartLabel(item?.label || payload?.value);

  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={0}
        y={0}
        dy={12}
        textAnchor="end"
        transform="rotate(-35)"
        fill="var(--color-text-tertiary, #94a3b8)"
        fontSize={11}
        fontWeight={500}
      >
        {label}
      </text>
    </g>
  );
}

function LeadPipeClickZones({ data, xAxisMap, offset, onSelect }) {
  const xAxis = Object.values(xAxisMap || {})[0];
  const ticks = xAxis?.ticks || [];
  const scale = xAxis?.scale;
  const scaleBandWidth = typeof scale?.bandwidth === "function" ? Number(scale.bandwidth()) : 0;
  const tickGap =
    ticks.length > 1
      ? Math.abs(Number(ticks[1]?.coordinate) - Number(ticks[0]?.coordinate))
      : 0;
  const bandWidth = scaleBandWidth || Number(xAxis?.bandSize) || tickGap || 32;
  const chartTop = Number(offset?.top || 0);
  const chartHeight = Number(offset?.height || 0);

  if (!data?.length || !chartHeight) return null;

  const tickByValue = ticks.reduce((acc, tick) => {
    acc[tick.value] = tick;
    return acc;
  }, {});

  const getItemCenterX = (item, index) => {
    const tick = tickByValue[item?.key] || ticks[index];
    const scaledX = typeof scale === "function" ? Number(scale(item?.key)) + bandWidth / 2 : NaN;
    const tickX = Number(tick?.coordinate);
    return Number.isFinite(scaledX) ? scaledX : tickX;
  };

  return (
    <g>
      {data.map((item, index) => {
        const centerX = getItemCenterX(item, index);
        if (!Number.isFinite(centerX)) return null;

        return (
          <rect
            key={item.key}
            x={centerX - bandWidth / 2}
            y={chartTop}
            width={bandWidth}
            height={chartHeight}
            fill="transparent"
            style={{ cursor: "pointer" }}
            onClick={() => onSelect(item)}
          />
        );
      })}
    </g>
  );
}

function LeadPhaseSeparators({ data, xAxisMap, offset }) {
  const xAxis = Object.values(xAxisMap || {})[0];
  const ticks = xAxis?.ticks || [];
  const scale = xAxis?.scale;
  const bandWidth = typeof scale?.bandwidth === "function" ? scale.bandwidth() : 0;
  const chartTop = Number(offset?.top || 0);
  const chartBottom = chartTop + Number(offset?.height || 0);

  if (!data?.length) return null;

  const tickByValue = ticks.reduce((acc, tick) => {
    acc[tick.value] = tick;
    return acc;
  }, {});
  const getItemX = (item, index) => {
    const tick = tickByValue[item?.key] || ticks[index];
    const scaledX = typeof scale === "function" ? Number(scale(item?.key)) + bandWidth / 2 : NaN;
    const tickX = Number(tick?.coordinate);
    return Number.isFinite(scaledX) ? scaledX : tickX;
  };

  const separators = [];
  for (let index = 0; index < data.length - 1; index += 1) {
    if (data[index]?.phaseKey === data[index + 1]?.phaseKey) continue;

    const currentX = getItemX(data[index], index);
    const nextX = getItemX(data[index + 1], index + 1);

    if (!Number.isFinite(currentX) || !Number.isFinite(nextX)) continue;
    separators.push((currentX + nextX) / 2);
  }

  const headers = [];
  let groupStart = 0;
  for (let index = 0; index <= data.length; index += 1) {
    const isEnd = index === data.length || data[index]?.phaseKey !== data[groupStart]?.phaseKey;
    if (!isEnd) continue;

    const groupItems = data.slice(groupStart, index);
    const phaseKey = groupItems[0]?.phaseKey;
    if (phaseKey === "ENTREVISTA" || phaseKey === "STANDBY") {
      const xs = groupItems
        .map((item, itemIndex) => getItemX(item, groupStart + itemIndex))
        .filter(Number.isFinite);
      const totalQty = groupItems.reduce((sum, item) => sum + Number(item?.qty || 0), 0);

      if (xs.length) {
        headers.push({
          key: phaseKey,
          x: (Math.min(...xs) + Math.max(...xs)) / 2,
          label: `${groupItems[0]?.phaseLabel || phaseKey}: ${totalQty.toLocaleString("pt-BR")}`,
        });
      }
    }

    groupStart = index;
  }

  return (
    <g>
      {headers.map((header) => (
        <text
          key={header.key}
          x={header.x}
          y={chartTop + 12}
          textAnchor="middle"
          fill="var(--text-primary, #0f172a)"
          fontSize={11}
          fontWeight={800}
        >
          {header.label}
        </text>
      ))}
      {separators.map((x, index) => (
        <line
          key={index}
          x1={x}
          x2={x}
          y1={chartTop}
          y2={chartBottom}
          stroke="#94a3b8"
          strokeWidth={1}
          strokeDasharray="5 5"
          opacity={0.8}
        />
      ))}
    </g>
  );
}

function BarraPipe({ data }) {
  const isMobile = useIsMobile();
  const [selectedBarKey, setSelectedBarKey] = useState(null);
  const visibleData = (data || []).filter((item) => Number(item?.qty) > 0);
  const selectedBar = visibleData.find((item) => item.key === selectedBarKey);
  const filteredRows = useMemo(
    () =>
      selectedBar
        ? [...(selectedBar.rows || [])]
            .sort((a, b) => (a?.title || "").localeCompare(b?.title || "", "pt-BR"))
            .map((row, index) => ({
              id: row.id || `${selectedBar.key}-${row.title || "sem-titulo"}-${index}`,
              title: row.title || "-",
              stageLabel: selectedBar.phaseLabel || resolveStageLabel(row?.stagE_ID || ""),
              etapa:
                selectedBar.phaseKey === "ENTREVISTA" || selectedBar.phaseKey === "STANDBY"
                  ? selectedBar.label
                  : selectedBar.phaseKey === "DESCARTE"
                    ? getEtapaValue(row, "Não informado")
                    : "-",
              dateValue: formatDealDate(getFieldValue(row, ["datE_MODIFY", "datE_CREATE"])),
            }))
        : [],
    [selectedBar]
  );

  const handleBarCommand = (bar) => {
    if (Number(bar?.qty || 0) <= 0) return;
    setSelectedBarKey((prev) => (prev === bar.key ? null : bar.key));
  };

  return (
    <Card
      padding="20px 24px"
      style={{
        flex: 2,
        minWidth: 0,
        width: "100%",
        marginBottom: 0,
        border: "0.5px solid var(--color-border-tertiary, var(--border))",
        borderRadius: "var(--border-radius-lg, var(--radius-lg))",
        background: "var(--color-background-primary, var(--surface))",
        boxShadow: "none",
      }}
    >
      <style>{`
        @media (prefers-color-scheme: dark) {
          .lead-pipe-tooltip {
            background: #2a2a2a !important;
            border-color: rgba(255,255,255,0.14) !important;
            color: #f8fafc !important;
          }
          .lead-pipe-tooltip div {
            color: inherit !important;
          }
        }
      `}</style>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 18, marginBottom: 18, flexWrap: "wrap" }}>
        <div>
          <div
            style={{
              fontSize: 15,
              color: "var(--text-primary)",
              fontWeight: 700,
              marginBottom: 16,
            }}
          >
            PIPE Empreendimentos
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          {LEAD_PHASE_LEGEND.map((item) => (
            <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-secondary)" }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: item.color, display: "inline-block" }} />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={isMobile ? 250 : 286}>
        <BarChart data={visibleData} barSize={isMobile ? 22 : 32} margin={{ top: 6, right: isMobile ? 0 : 8, left: isMobile ? -18 : 0, bottom: isMobile ? 64 : 72 }}>
          <CartesianGrid vertical={false} stroke="var(--color-border-tertiary, #e2e8f0)" strokeWidth={0.5} />
          <XAxis
            dataKey="key"
            axisLine={false}
            tickLine={false}
            tick={(props) => <LeadPipeXAxisTick {...props} data={visibleData} />}
            interval={0}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "var(--color-text-tertiary, #94a3b8)" }}
            tickCount={5}
            tickFormatter={(v) => Number(v || 0).toLocaleString("pt-BR")}
          />
          <Tooltip content={<LeadPipeTooltip />} cursor={{ fill: "rgba(148, 163, 184, 0.12)" }} />
          <Bar
            dataKey="qty"
            radius={[4, 4, 0, 0]}
            isAnimationActive={false}
            onClick={(bar) => handleBarCommand(bar?.payload)}
          >
            {visibleData.map((entry) => (
              <Cell
                key={entry.key}
                fill={entry.fill || entry.color}
                opacity={selectedBarKey && selectedBarKey !== entry.key ? 0.45 : 1}
                style={{ cursor: "pointer", outline: "none" }}
              />
            ))}
          </Bar>
          <Customized component={(props) => <LeadPipeClickZones {...props} data={visibleData} onSelect={handleBarCommand} />} />
          <Customized component={(props) => <LeadPhaseSeparators {...props} data={visibleData} />} />
        </BarChart>
      </ResponsiveContainer>

      {selectedBar && filteredRows.length > 0 && (
        <div style={{ marginTop: 10, border: "1px solid var(--border-light)", borderRadius: 8, overflow: "hidden" }}>
          <div style={{ padding: "8px 10px", borderBottom: "1px solid var(--border-light)", fontSize: 11, fontWeight: 700, color: "var(--text-secondary)" }}>
            {selectedBar.phaseLabel}: {selectedBar.fullLabel || selectedBar.label}
          </div>
          <div style={{ maxHeight: 180, overflowY: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f8fafc" }}>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Title</th>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Status</th>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Etapa</th>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Data</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row) => (
                  <tr key={row.id} style={{ borderTop: "1px solid var(--border-light)" }}>
                    <td style={{ padding: "8px 10px", fontSize: 11, color: "var(--text-primary)" }}>{row.title}</td>
                    <td style={{ padding: "8px 10px", fontSize: 11, color: "var(--text-secondary)" }}>{row.stageLabel}</td>
                    <td style={{ padding: "8px 10px", fontSize: 11, color: "var(--text-secondary)" }}>{row.etapa}</td>
                    <td style={{ padding: "8px 10px", fontSize: 11, color: "var(--text-secondary)" }}>{row.dateValue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Card>
  );
}


function DescartePorMotivo({ data }) {
  const isMobile = useIsMobile();
  const { total, items } = data;
  const [selectedMotivo, setSelectedMotivo] = useState(null);
  const maxQty = Math.max(...items.map((item) => Number(item.qty || 0)), 1);
  const valorEmRisco = items.reduce((sum, item) => sum + Number(item.total || 0), 0);
  const formatMillions = (value) =>
    `R$ ${(Number(value || 0) / 1000000).toLocaleString("pt-BR", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })} mi`;
  const selectedItem = items.find((item) => item.motivo === selectedMotivo);
  const selectedRows = useMemo(
    () =>
      selectedItem
        ? [...(selectedItem.rows || [])]
            .sort((a, b) => (a?.title || "").localeCompare(b?.title || "", "pt-BR"))
            .map((row, index) => ({
              id: row.id || `${selectedItem.motivo}-${row.title || "sem-titulo"}-${index}`,
              title: row.title || "-",
              motivo: selectedItem.motivo,
              dateValue: formatDealDate(getFieldValue(row, ["datE_MODIFY", "datE_CREATE"])),
            }))
        : [],
    [selectedItem]
  );
  const handleMotivoClick = (item) => {
    if (Number(item?.qty || 0) <= 0) return;
    setSelectedMotivo((prev) => (prev === item.motivo ? null : item.motivo));
  };

  return (
    <Card style={{ flex: 1, minWidth: 0, height: isMobile ? "auto" : 520, maxHeight: isMobile ? "none" : 520, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", justifyContent: "space-between", alignItems: isMobile ? "stretch" : "flex-start", gap: 14, marginBottom: 14, flexShrink: 0 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: "var(--text-primary)" }}>
            Descarte por Motivo
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, minWidth: 0 }}>
          <div style={{ background: "var(--surface-2)", borderRadius: 8, padding: "8px 10px" }}>
            <div style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase" }}>Total descartado</div>
            <div style={{ fontSize: 14, color: "var(--text-primary)", fontWeight: 800 }}>{total.toLocaleString("pt-BR")} propostas</div>
          </div>
          <div style={{ background: "var(--surface-2)", borderRadius: 8, padding: "8px 10px" }}>
            <div style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase" }}>Valor em risco</div>
            <div style={{ fontSize: 14, color: "#791F1F", fontWeight: 800 }}>{formatMillions(valorEmRisco)}</div>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1, minHeight: 0, overflowY: "auto", paddingRight: 2 }}>
        {items.map((item) => {
          const pct = (Number(item.qty || 0) / maxQty) * 100;
          return (
            <div
              key={item.motivo}
              onClick={() => handleMotivoClick(item)}
              title="Clique para abrir/fechar a planilha"
              onMouseEnter={(event) => { event.currentTarget.style.background = "var(--surface-2)"; }}
              onMouseLeave={(event) => { event.currentTarget.style.background = selectedMotivo === item.motivo ? "var(--surface-2)" : "transparent"; }}
              style={{ display: "grid", gridTemplateColumns: isMobile ? "minmax(0, 1fr) 48px 36px 62px" : "minmax(120px, 1.15fr) minmax(90px, 1fr) 52px 78px", alignItems: "center", gap: isMobile ? 6 : 10, borderRadius: 8, padding: "4px 8px", transition: "background 0.15s ease", cursor: "pointer", background: selectedMotivo === item.motivo ? "var(--surface-2)" : "transparent" }}
            >
              <span title={item.motivo} style={{ fontSize: 13, color: "var(--text-secondary)", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {item.motivo}
              </span>
              <div style={{ height: 6, background: "var(--border-light)", borderRadius: 99, overflow: "hidden" }}>
                <div style={{ height: 6, width: `${pct}%`, background: "#E24B4A", borderRadius: 99 }} />
              </div>
              <span style={{ fontSize: 13, color: "var(--text-primary)", fontWeight: 800, textAlign: "right" }}>{item.qty}</span>
              <span style={{ fontSize: 12, color: "#791F1F", fontWeight: 800, textAlign: "right" }}>{formatMillions(item.total)}</span>
            </div>
          );
        })}

        {items.length === 0 && (
          <div style={{ textAlign: "center", padding: "20px 0", color: "var(--text-muted)", fontSize: 13 }}>
            Nenhum descarte encontrado
          </div>
        )}
      </div>

      {selectedItem && selectedRows.length > 0 && (
        <div style={{ marginTop: 10, border: "1px solid var(--border-light)", borderRadius: 8, overflow: "hidden", flexShrink: 0 }}>
          <div style={{ padding: "8px 10px", borderBottom: "1px solid var(--border-light)", fontSize: 11, fontWeight: 700, color: "var(--text-secondary)" }}>
            Motivo: {selectedItem.motivo}
          </div>
          <div style={{ maxHeight: 150, overflowY: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f8fafc" }}>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Title</th>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Motivo</th>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Data</th>
                </tr>
              </thead>
              <tbody>
                {selectedRows.map((row) => (
                  <tr key={row.id} style={{ borderTop: "1px solid var(--border-light)" }}>
                    <td style={{ padding: "8px 10px", fontSize: 11, color: "var(--text-primary)" }}>{row.title}</td>
                    <td style={{ padding: "8px 10px", fontSize: 11, color: "var(--text-secondary)" }}>{row.motivo}</td>
                    <td style={{ padding: "8px 10px", fontSize: 11, color: "var(--text-secondary)" }}>{row.dateValue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Card>
  );
}

function TabelaClientes({ data, exportData, expanded, onToggleExpand, canExpand }) {
  const rowsForExport = Array.isArray(exportData) ? exportData : data;
  const hasData = Array.isArray(rowsForExport) && rowsForExport.length > 0;

  const handleExportXlsx = () => {
    if (!hasData) return;

    const rows = rowsForExport.map((row) => ({
      Cliente: row.title ?? "-",
      Valor: Number(row.opportunity || 0),
      Status: row.status ?? "-",
      Etapa: row.etapa ?? "-",
      Banco: row.banco ?? "-",
      "Ultimo comentario": row.comentario ?? "-",
      "Data criacao": row.dataCriacao ?? "-",
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Clientes");
    const dateKey = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(workbook, `clientes-dashboard-1-${dateKey}.xlsx`);
  };

  return (
    <Card style={{ flex: 2, minWidth: 0, width: "100%" }}>
      <SectionHeader
        title="Clientes"
        action={
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={handleExportXlsx}
              disabled={!hasData}
              style={{
                border: "1px solid var(--border)",
                borderRadius: 8,
                padding: "6px 14px",
                background: "white",
                fontSize: 12,
                color: "var(--text-secondary)",
                cursor: hasData ? "pointer" : "not-allowed",
                fontWeight: 500,
                opacity: hasData ? 1 : 0.6,
              }}
            >
              Exportar
            </button>
            <button
              onClick={onToggleExpand}
              disabled={!canExpand}
              style={{
                border: "1px solid var(--border)",
                borderRadius: 8,
                padding: "6px 14px",
                background: "white",
                fontSize: 12,
                color: "var(--text-secondary)",
                cursor: canExpand ? "pointer" : "not-allowed",
                fontWeight: 500,
                opacity: canExpand ? 1 : 0.6,
              }}
            >
              {expanded ? "Ver menos" : "Ver mais"}
            </button>
          </div>
        }
      />
      <div style={{ overflowX: "auto", width: "100%" }}>
      <table style={{ width: "100%", minWidth: 720, borderCollapse: "collapse" }}>
       <thead>
  <tr style={{ borderBottom: "1px solid var(--border-light)" }}>
    {["Cliente", "Valor", "Status", "Etapa", "Banco", "Ultimo Comentario"].map(h => (
      <th key={h} style={{ textAlign: "left", padding: "8px 12px", fontSize: 11, color: "var(--text-muted)", fontWeight: 600 }}>{h}</th>
    ))}
  </tr>
</thead>
<tbody>
  {data.map((row, i) => (
    <tr key={row.id} style={{ borderBottom: "1px solid var(--border-light)" }}>
      <td style={{ padding: "11px 12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Avatar
            initials={row.title.split(" ").slice(0, 2).map(n => n[0]).join("").toUpperCase()}
            color={`hsl(${i * 47 + 190}, 65%, 55%)`}
            size={30}
          />
          <span style={{ fontSize: 12, fontWeight: 500, maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {row.title}
          </span>
        </div>
      </td>
      <td style={{ padding: "11px 12px" }}>
        <span style={{ background: "var(--blue-light)", color: "var(--blue)", borderRadius: 6, padding: "3px 10px", fontSize: 12, fontWeight: 600 }}>
          {row.formatted}
        </span>
      </td>
      <td style={{ padding: "11px 12px" }}><Badge label={row.status} /></td>
      <td style={{ padding: "11px 12px", fontSize: 12, color: "var(--text-secondary)", maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{row.etapa}</td>
      <td style={{ padding: "11px 12px", fontSize: 12, color: "var(--text-secondary)" }}>{row.banco}</td>
      <td style={{ padding: "11px 12px", fontSize: 12, color: "var(--text-secondary)", maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {row.comentario}
      </td>
    </tr>
  ))}
</tbody>
      </table>
      </div>
    </Card>
  );
}

export default function DashboardPage() {
  const [chartPeriod, setChartPeriod] = useState("Monthly");
  const [clientesExpanded, setClientesExpanded] = useState(false);
  const [selectedAnalista, setSelectedAnalista] = useState("all");
  const [selectedBanco, setSelectedBanco] = useState("all");
  const [periodStartDate, setPeriodStartDate] = useState("");
  const [periodEndDate, setPeriodEndDate] = useState("");
  const [selectedEmpreendimentoId, setSelectedEmpreendimentoId] = useState("all");
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  
 
  const { negocios, loading,error } = useNegociosGeral();

  const analistasOptions = useMemo(() => {
    const map = new Map();

    for (const deal of negocios || []) {
      const label = getAnalistaLabel(deal);
      if (!label) continue;
      const value = normalizeFilterKey(label);
      const current = map.get(value);
      if (current) {
        current.count += 1;
      } else {
        map.set(value, { value, label, count: 1 });
      }
    }

    return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label, "pt-BR"));
  }, [negocios]);

  const empreendimentoOptions = useMemo(() => {
    return Object.entries(EMPREENDIMENTO_LABEL_BY_ID)
      .map(([id, label]) => ({ id: String(id), label: String(label) }))
      .sort((a, b) => a.label.localeCompare(b.label, "pt-BR"));
  }, []);

  const handleEmpreendimentoChange = (nextId) => {
    setSelectedEmpreendimentoId(nextId);
    if (!nextId || nextId === "all") return;
    navigate(`/dashboard-2?empreendimentoId=${encodeURIComponent(nextId)}`);
  };

  const handleClearFilters = () => {
    setSelectedAnalista("all");
    setSelectedBanco("all");
    setSelectedEmpreendimentoId("all");
    setPeriodStartDate(createDateBounds?.min || "");
    setPeriodEndDate(createDateBounds?.max || "");
  };

  useEffect(() => {
    if (selectedAnalista === "all") return;
    const stillExists = analistasOptions.some((option) => option.value === selectedAnalista);
    if (!stillExists) setSelectedAnalista("all");
  }, [analistasOptions, selectedAnalista]);

  const negociosFiltradosPorAnalista = useMemo(() => {
    if (selectedAnalista === "all") return negocios;
    return (negocios || []).filter((deal) => normalizeFilterKey(getAnalistaLabel(deal)) === selectedAnalista);
  }, [negocios, selectedAnalista]);

  const bancosOptions = useMemo(() => {
    const map = new Map();

    for (const deal of negociosFiltradosPorAnalista || []) {
      const label = resolveBankLabel(deal?.instituicaoFinanceira);
      const value = normalizeFilterKey(label);
      const current = map.get(value);
      if (current) {
        current.count += 1;
      } else {
        map.set(value, { value, label, count: 1 });
      }
    }

    return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label, "pt-BR"));
  }, [negociosFiltradosPorAnalista]);

  useEffect(() => {
    if (selectedBanco === "all") return;
    const stillExists = bancosOptions.some((option) => option.value === selectedBanco);
    if (!stillExists) setSelectedBanco("all");
  }, [bancosOptions, selectedBanco]);

  const negociosFiltradosPorBanco = useMemo(() => {
    if (selectedBanco === "all") return negociosFiltradosPorAnalista;
    return (negociosFiltradosPorAnalista || []).filter(
      (deal) => normalizeFilterKey(resolveBankLabel(deal?.instituicaoFinanceira)) === selectedBanco
    );
  }, [negociosFiltradosPorAnalista, selectedBanco]);

  const createDateBounds = useMemo(() => {
    let minDate = null;
    let maxDate = null;

    for (const deal of negociosFiltradosPorBanco || []) {
      const createdAt = parseDateFromDeal(deal?.datE_CREATE);
      if (!createdAt) continue;
      if (!minDate || createdAt < minDate) minDate = createdAt;
      if (!maxDate || createdAt > maxDate) maxDate = createdAt;
    }

    if (!minDate || !maxDate) return null;
    return {
      min: formatDateInputValue(minDate),
      max: formatDateInputValue(maxDate),
    };
  }, [negociosFiltradosPorBanco]);

  useEffect(() => {
    if (!createDateBounds) {
      setPeriodStartDate("");
      setPeriodEndDate("");
      return;
    }

    setPeriodStartDate((prev) => prev || createDateBounds.min);
    setPeriodEndDate((prev) => prev || createDateBounds.max);
  }, [createDateBounds]);

  const negociosFiltrados = useMemo(() => {
    const start = parseDateInput(periodStartDate);
    const end = parseDateInput(periodEndDate);

    if (!start && !end) return negociosFiltradosPorBanco;

    let min = start;
    let max = end;
    if (min && max && min > max) {
      min = end;
      max = start;
    }

    return (negociosFiltradosPorBanco || []).filter((deal) => {
      const createdAt = parseDateFromDeal(deal?.datE_CREATE);
      if (!createdAt) return false;
      if (min && createdAt < min) return false;
      if (max && createdAt > max) return false;
      return true;
    });
  }, [negociosFiltradosPorBanco, periodStartDate, periodEndDate]);

  //cards
  const abertura = useKpiAbertura(negociosFiltrados);
  const emAndamento = useKpiEmAndamento(negociosFiltrados);
  const aprovado = useKpiAprovado(negociosFiltrados);
  const emitido = useKpiEmitido(negociosFiltrados);
  const descarte = useGraficoDescarte(negociosFiltrados);
  const { quitados, descartados } = useKpiDescartes(descarte, abertura.qty);

  // visao volume por banco
  const bancos = useGraficoBancos(negociosFiltrados);

  // visao pipe
  const pipe = useGraficoPipe(negociosFiltrados);

  // visao funil
  const pipeOperacional = useGraficoPipeOperacional(negociosFiltrados);

  //tabela clientes
  const clientesLimit = clientesExpanded ? Number.POSITIVE_INFINITY : 8;
  const clientes = useTabelaClientes(negociosFiltrados, clientesLimit);
  const clientesTodos = useTabelaClientes(negociosFiltrados, Number.POSITIVE_INFINITY);
  const canExpandClientes = (negociosFiltrados?.length || 0) > 8;
  const rankingEmpreendimentosDataset = useRankingEmpreendimentosDataset(negociosFiltrados);

  return (
    <PageWrapper>
      {error && (
        <Card style={{ marginBottom: 12, border: "1px solid var(--red-light)", background: "#fff7f7" }}>
          <div style={{ fontSize: 13, color: "var(--red-text)", fontWeight: 600 }}>
            Falha ao carregar dashboard: {error.message || "erro desconhecido"}
          </div>
        </Card>
      )}      <div style={{ display: "flex", alignItems: isMobile ? "stretch" : "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <input
          type="date"
          value={periodStartDate}
          min={createDateBounds?.min || undefined}
          max={createDateBounds?.max || undefined}
          onChange={(e) => setPeriodStartDate(e.target.value)}
          style={{
            minWidth: isMobile ? 0 : 230,
            width: isMobile ? "100%" : undefined,
            height: 40,
            border: "1px solid #d1d5db",
            borderRadius: 12,
            background: "#ffffff",
            padding: "0 12px",
            fontSize: 14,
            color: "#1f2937",
            outline: "none",
          }}
        />
        <input
          type="date"
          value={periodEndDate}
          min={createDateBounds?.min || undefined}
          max={createDateBounds?.max || undefined}
          onChange={(e) => setPeriodEndDate(e.target.value)}
          style={{
            minWidth: isMobile ? 0 : 230,
            width: isMobile ? "100%" : undefined,
            height: 40,
            border: "1px solid #d1d5db",
            borderRadius: 12,
            background: "#ffffff",
            padding: "0 12px",
            fontSize: 14,
            color: "#1f2937",
            outline: "none",
          }}
        />
        <div
          style={{
            minWidth: isMobile ? 0 : 230,
            width: isMobile ? "100%" : undefined,
            height: 40,
            border: "1px solid #d1d5db",
            borderRadius: 12,
            background: "#ffffff",
            padding: "0 12px",
            display: "flex",
            alignItems: "center",
          }}
        >
          <select
            value={selectedAnalista}
            onChange={(e) => setSelectedAnalista(e.target.value)}
            style={{
              width: "100%",
              border: "none",
              background: "transparent",
              outline: "none",
              fontSize: 14,
              color: "#1f2937",
              cursor: "pointer",
            }}
          >
            <option value="all">Analista - Todos ({analistasOptions.length})</option>
            {analistasOptions.map((option) => (
              <option key={option.value} value={option.value}>
                Analista - {option.label} ({option.count})
              </option>
            ))}
          </select>
        </div>
        <div
          style={{
            minWidth: isMobile ? 0 : 230,
            width: isMobile ? "100%" : undefined,
            height: 40,
            border: "1px solid #d1d5db",
            borderRadius: 12,
            background: "#ffffff",
            padding: "0 12px",
            display: "flex",
            alignItems: "center",
          }}
        >
          <select
            value={selectedBanco}
            onChange={(e) => setSelectedBanco(e.target.value)}
            style={{
              width: "100%",
              border: "none",
              background: "transparent",
              outline: "none",
              fontSize: 14,
              color: "#1f2937",
              cursor: "pointer",
            }}
          >
            <option value="all">Banco - Todos ({bancosOptions.length})</option>
            {bancosOptions.map((option) => (
              <option key={option.value} value={option.value}>
                Banco - {option.label} ({option.count})
              </option>
            ))}
          </select>
        </div>
        <div
          style={{
            minWidth: isMobile ? 0 : 260,
            width: isMobile ? "100%" : undefined,
            height: 40,
            border: "1px solid #d1d5db",
            borderRadius: 12,
            background: "#ffffff",
            padding: "0 12px",
            display: "flex",
            alignItems: "center",
          }}
        >
          <select
            value={selectedEmpreendimentoId}
            onChange={(e) => handleEmpreendimentoChange(e.target.value)}
            style={{
              width: "100%",
              border: "none",
              background: "transparent",
              outline: "none",
              fontSize: 14,
              color: "#1f2937",
              cursor: "pointer",
            }}
          >
            <option value="all">Empreendimento - Todos ({empreendimentoOptions.length})</option>
            {empreendimentoOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.id} - {option.label}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={handleClearFilters}
          style={{
            marginLeft: isMobile ? 0 : "auto",
            width: isMobile ? "100%" : undefined,
            height: 40,
            border: "1px solid #d1d5db",
            borderRadius: 12,
            background: "#ffffff",
            padding: "0 14px",
            fontSize: 13,
            color: "#1f2937",
            fontWeight: 600,
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          Limpar
        </button>
      </div>
      {/* Promo + KPI row */}
      <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: 16, marginBottom: 16, flexWrap: "wrap" }}>
      <RankingEmpreendimentosCard dataset={rankingEmpreendimentosDataset} showProposalCountLine />
        {/* KPI Cards */}
              
     <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, minmax(0, 1fr))", gap: 12, flex: 1, minWidth: 0 }}>
  <KPICard
    icon={<AberturaIcon style={{ width: 16, height: 16, display: "block" }} />}
    label="Abertura"
    value={loading ? "..." : abertura.formatted}
    qty={loading ? "-" : abertura.qty}
    delta=""
    rows={abertura.filtered ?? []}
    loading={loading}
    sheetTitle="Propostas em abertura"
    dateField="datE_CREATE"
  />
  <GaugeCard
    percent={emAndamento.percent}
    percentLabel={loading ? "" : emAndamento.delta}
    value={loading ? "..." : emAndamento.formatted}
    count={loading ? "-" : emAndamento.qty}
    rows={emAndamento.filtered ?? []}
    loading={loading}
    dateField="datE_MODIFY"
  />
  <KPICard
    icon={<QuitadoIcon style={{ width: 16, height: 16, display: "block" }} />}
    label="Quitados"
    value={loading ? "..." : quitados.formatted}
    qty={loading ? "-" : quitados.qty}
    delta={loading ? "" : quitados.delta}
    rows={quitados.filtered ?? []}
    loading={loading}
    sheetTitle="Propostas quitadas"
    dateField={["datE_MODIFY", "datE_CREATE"]}
    iconBoxStyle={{ background: "rgba(226, 75, 74, 0.14)", color: "#B91C1C" }}
  />
  <KPICard
    icon={<AprovadoIcon style={{ width: 16, height: 16, display: "block" }} />}
    label="Aprovado"
    value={loading ? "..." : aprovado.formatted}
    qty={loading ? "-" : aprovado.qty}
    delta={loading ? "" : aprovado.delta}
    rows={aprovado.filtered ?? []}
    loading={loading}
    sheetTitle="Propostas aprovadas"
    dateField={["uF_CRM_1741716991", "UF_CRM_1741716991"]}
  />
  <KPICard
    icon={<EmitidoIcon style={{ width: 16, height: 16, display: "block" }} />}
    label="Emitido"
    value={loading ? "..." : emitido.formatted}
    qty={loading ? "-" : emitido.qty}
   delta={loading ? "" : emitido.delta}
    rows={emitido.filtered ?? []}
    loading={loading}
    sheetTitle="Propostas emitidas"
    dateField={["uF_CRM_1741715854", "UF_CRM_1741715854"]}
    iconBoxStyle={{ background: "rgba(34, 197, 94, 0.14)", color: "#15803D" }}
  />
  <KPICard
    icon={<DescartadosIcon style={{ width: 16, height: 16, display: "block" }} />}
    label="Descartados"
    value={loading ? "..." : descartados.formatted}
    qty={loading ? "-" : descartados.qty}
    delta={loading ? "" : descartados.delta}
    rows={descartados.filtered ?? []}
    loading={loading}
    sheetTitle="Propostas descartadas"
    dateField={["datE_MODIFY", "datE_CREATE"]}
  />
</div>
      </div>



      {/* Charts row */}
      <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: 16, marginBottom: 16 }}>
        {/* Bar Chart */}

 {/* Donut Chart */}
       <DonutBancos data={bancos} rows={negociosFiltrados} loading={loading} />

      
      <BarraPipe data={pipe} />


       
      </div>
   


 {/* Descarte + Finalizacoes */}
    <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: 16, marginBottom: 16 }}>
 {/* PIPE Operacional */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <FunnelChart data={pipeOperacional} rows={negociosFiltrados} loading={loading} />
        </div>

      {/* Descarte por Etapa */}
     <DescartePorMotivo data={descarte} />

     

    </div>


      {/* Table + Activities */}
      <div style={{ display: "flex", gap: 16, flexDirection: "column" }}>
        <GoogleGoiasMapCard
          apiKey={GOOGLE_MAPS_API_KEY}
          mapId={GOOGLE_MAPS_MAP_ID}
          markers={GO_TEST_MARKERS_LATLNG_EXAMPLE}
        />

        {/* Table */}
        <div style={{ display: "flex", gap: 16, minWidth: 0 }}>
          <TabelaClientes
            data={clientes}
            exportData={clientesTodos}
            expanded={clientesExpanded}
            canExpand={canExpandClientes}
            onToggleExpand={() => setClientesExpanded((prev) => !prev)}
          />
        </div>
      </div>
     
    </PageWrapper>
  );
}










