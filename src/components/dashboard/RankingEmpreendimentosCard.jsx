import { Card, SectionHeader } from "../shared";
import { ComposedChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Line, LabelList } from "recharts";
import { useIsMobile } from "../../hooks/useIsMobile";

const moneyFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const compactNumber = new Intl.NumberFormat("pt-BR", {
  notation: "compact",
  compactDisplay: "short",
  maximumFractionDigits: 1,
});

function formatYAxisCompact(value) {
  return compactNumber.format(Number(value) || 0);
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
      <text {...sharedTextProps} x={cx} y={cy} transform={`rotate(-90 ${cx} ${cy})`} fill="rgba(0,0,0,0.5)">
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

export default function RankingEmpreendimentosCard({
  dataset = [],
  height = 300,
  showProposalCountLine = true,
}) {
  const isMobile = useIsMobile();
  const chartHeight = isMobile ? 240 : height;
  const cardStyle = isMobile ? { minWidth: 0, width: "100%" } : { minWidth: 600 };
  const chartData = Array.isArray(dataset)
    ? dataset.map((item) => ({
        ...item,
        value: Number(item?.value) || 0,
        count: Number(item?.count) || 0,
      }))
    : [];

  if (!chartData.length) {
    return (
      <Card style={cardStyle} padding={isMobile ? "16px" : "20px 20px 14px"}>
        <SectionHeader title="Ranking por Empreendimento" />
        <div style={{ padding: "30px 8px 24px", color: "var(--text-muted)", fontSize: 13 }}>
          Sem dados de empreendimento para exibir no momento.
        </div>
      </Card>
    );
  }

  return (
    <Card style={cardStyle} padding={isMobile ? "16px" : "20px 20px 14px"}>
      <SectionHeader title="Ranking por Empreendimento" />
      <div style={{ height: chartHeight, marginTop: 2 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 24, right: isMobile ? 4 : 18, left: isMobile ? -16 : 8, bottom: 12 }} barCategoryGap="30%">
            <XAxis dataKey="name" tick={false} axisLine={{ stroke: "rgba(2,6,23,0.45)" }} tickLine={{ stroke: "rgba(2,6,23,0.45)" }} interval={0} />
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
                    <div style={{ fontSize: 13, color: "#003a5d", marginBottom: 4 }}>
                      Valor : {moneyFormatter.format(Number(row.value) || 0)}
                    </div>
                    <div style={{ fontSize: 12, color: "#003a5d", fontWeight: 600 }}>
                      Qtd : {Number(row.count || 0).toLocaleString("pt-BR")} propostas
                    </div>
                  </div>
                );
              }}
            />
            <Bar dataKey="value" fill="#003a5d" barSize={isMobile ? 30 : 84} isAnimationActive={false} radius={[8, 8, 0, 0]}>
              <LabelList dataKey="name" content={RankingEmpreendimentoVerticalLabel} />
            </Bar>
            {showProposalCountLine ? (
              <Line
                yAxisId="countAxis"
                type="linear"
                dataKey="count"
                stroke="#003a5d"
                strokeWidth={1.3}
                dot={false}
                activeDot={{ r: 4 }}
                isAnimationActive={false}
              />
            ) : null}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

