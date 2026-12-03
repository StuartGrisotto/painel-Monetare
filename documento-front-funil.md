# Codigo do front do funil operacional

Este documento junta o codigo do funil usado no dashboard para servir como modelo em outro projeto.

Fonte no projeto atual:

- `src/pages/DashboardPage1.jsx`
- `src/hooks/useGraficoPipeOperacional.js`

## Dependencias

```bash
npm install react
```

O funil abaixo nao depende de Recharts. Ele usa apenas React, `div`, `clip-path` e estilos inline.

## Componente completo

Crie um arquivo como `FunnelChart.jsx`:

```jsx
import { useMemo, useState } from "react";

function Card({ children, style = {}, padding = "20px 24px" }) {
  return (
    <div
      style={{
        background: "white",
        borderRadius: 16,
        padding,
        boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
        ...style,
      }}
    >
      {children}
    </div>
  );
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

function getDealStageId(deal) {
  return deal?.stagE_ID ?? deal?.stageid ?? deal?.stageId ?? deal?.stageID ?? deal?.STAGE_ID ?? "";
}

function resolveFunnelStageLabel(stageId) {
  const normalized = String(stageId || "").trim();
  if (!normalized) return null;
  return FUNNEL_STAGE_LABEL_BY_ID[normalized] || null;
}

function formatDealDate(value) {
  if (!value) return "-";

  const raw = String(value).trim();
  const parsed = new Date(raw);

  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString("pt-BR");
}

export default function FunnelChart({ data, rows = [], loading = false }) {
  const [selectedStage, setSelectedStage] = useState(null);

  const fmt = (value) => {
    const amount = Number(value) || 0;
    if (amount >= 1000000) return `R$ ${(amount / 1000000).toFixed(1)} mi`;
    if (amount >= 1000) return `R$ ${(amount / 1000).toFixed(1)} mil`;
    return "R$ 0,00";
  };

  const total = data.length || 1;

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
        {data.map((item, index) => {
          const topW = 100 - (index / total) * 68;
          const botW = 100 - ((index + 1) / total) * 68;
          const colorProgress = total <= 1 ? 0 : index / (total - 1);
          const r = Math.round(0 + 179 * colorProgress);
          const g = Math.round(58 + 154 * colorProgress);
          const b = Math.round(93 + 139 * colorProgress);
          const color = `rgb(${r},${g},${b})`;
          const leftClip = ((topW - botW) / 2 / topW) * 100;
          const rightClip = 100 - leftClip;
          const hasRows = Number(item?.qty || 0) > 0;

          return (
            <div
              key={item.fase}
              title={
                hasRows
                  ? `${item.fase}: ${fmt(item.total)} | ${item.qty} - Clique para abrir/fechar a planilha`
                  : `${item.fase}: ${fmt(item.total)} | ${item.qty}`
              }
              onClick={() => handleStageCommand(item)}
              style={{
                width: `${topW}%`,
                height: 40,
                background: color,
                clipPath: `polygon(${leftClip.toFixed(1)}% 100%, ${rightClip.toFixed(
                  1
                )}% 100%, 100% 0%, 0% 0%)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: loading || !hasRows ? "default" : "pointer",
                transition: "filter 0.15s",
              }}
              onMouseEnter={(event) => {
                event.currentTarget.style.filter = "brightness(1.12)";
              }}
              onMouseLeave={(event) => {
                event.currentTarget.style.filter = "none";
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#FFFFFF",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  maxWidth: "90%",
                  userSelect: "none",
                  textShadow: "0 1px 2px rgba(0,0,0,0.25)",
                }}
              >
                {item.fase} - {fmt(item.total)} | {item.qty}
              </span>
            </div>
          );
        })}
      </div>

      {selectedStage && filteredRows.length > 0 && (
        <div
          style={{
            marginTop: 10,
            border: "1px solid var(--border-light, #e5e7eb)",
            borderRadius: 8,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "8px 10px",
              borderBottom: "1px solid var(--border-light, #e5e7eb)",
              fontSize: 11,
              fontWeight: 700,
              color: "var(--text-secondary, #475569)",
            }}
          >
            Etapa: {selectedStage}
          </div>

          <div style={{ maxHeight: 180, overflowY: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f8fafc" }}>
                  <th style={tableHeaderStyle}>Title</th>
                  <th style={tableHeaderStyle}>Etapa</th>
                  <th style={tableHeaderStyle}>Data</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row) => (
                  <tr key={row.id} style={{ borderTop: "1px solid var(--border-light, #e5e7eb)" }}>
                    <td style={tableCellPrimaryStyle}>{row.title}</td>
                    <td style={tableCellSecondaryStyle}>{row.stageLabel}</td>
                    <td style={tableCellSecondaryStyle}>{row.dateValue}</td>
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

const tableHeaderStyle = {
  textAlign: "left",
  padding: "7px 10px",
  fontSize: 10,
  color: "var(--text-muted, #64748b)",
  fontWeight: 700,
};

const tableCellPrimaryStyle = {
  padding: "8px 10px",
  fontSize: 11,
  color: "var(--text-primary, #0f172a)",
};

const tableCellSecondaryStyle = {
  padding: "8px 10px",
  fontSize: 11,
  color: "var(--text-secondary, #475569)",
};
```

## Hook que monta os dados

Crie um arquivo como `useGraficoPipeOperacional.js`:

```jsx
import { useMemo } from "react";

const STAGES = [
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

const LABELS_ORDER = [...new Set(STAGES.map((stage) => stage.label))];

function getStageId(deal) {
  return deal?.stagE_ID ?? deal?.stageid ?? deal?.stageId ?? deal?.stageID ?? deal?.STAGE_ID ?? "";
}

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

export function useGraficoPipeOperacional(negocios) {
  return useMemo(() => {
    if (!negocios?.length) {
      return LABELS_ORDER.map((label) => ({ fase: label, qty: 0, total: 0 }));
    }

    const stageToLabel = {};
    STAGES.forEach((stage) => {
      stageToLabel[stage.key] = stage.label;
    });

    const map = {};
    LABELS_ORDER.forEach((label) => {
      map[label] = { qty: 0, total: 0 };
    });

    negocios.forEach((deal) => {
      const stageId = String(getStageId(deal)).trim();
      const label = stageToLabel[stageId];
      if (!label) return;

      map[label].qty += 1;
      map[label].total += parseOpportunityValue(deal.opportunity);
    });

    return LABELS_ORDER.map((label) => ({
      fase: label,
      qty: map[label].qty,
      total: map[label].total,
    }));
  }, [negocios]);
}
```

## Exemplo de uso

```jsx
import FunnelChart from "./FunnelChart";
import { useGraficoPipeOperacional } from "./useGraficoPipeOperacional";

export default function Dashboard({ negocios, loading }) {
  const pipeOperacional = useGraficoPipeOperacional(negocios);

  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      <FunnelChart data={pipeOperacional} rows={negocios} loading={loading} />
    </div>
  );
}
```

## Formato esperado dos dados

Cada item em `negocios` pode ter estes campos:

```js
{
  id: "123",
  title: "Nome do cliente ou proposta",
  opportunity: "R$ 250.000,00",
  stagE_ID: "NEW",
  datE_MODIFY: "2026-06-23T12:00:00",
  datE_CREATE: "2026-06-20T12:00:00"
}
```

O componente tambem aceita variacoes do campo de etapa:

```js
stageid
stageId
stageID
STAGE_ID
stagE_ID
```
