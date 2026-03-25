import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart, ComposedChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, Line,
  PieChart, Pie,LabelList ,
} from "recharts";
import { Card, SectionHeader, Badge, Avatar, Sparkline, PageWrapper, Select } from "../components/shared";
import { kpiCards, monthlyRevenue, saleReport, recentActivities, 
  rentalApplications,emAndamentoGauge,descartePorMotivo, 
  unidadesFinalizacao,pipeOperacional 
} from "../data/mockData";
import { useNegociosGeral } from "../hooks/useNegociosGeral";
import { useKpiAbertura } from "../hooks/useKpiAbertura";
import { useKpiEmAndamento } from "../hooks/useKpiEmAndamento";
import { useKpiAprovado } from "../hooks/useKpiAprovado";
import { useKpiEmitido } from "../hooks/useKpiEmitido";
import { useGraficoBancos } from "../hooks/useGraficoBancos";
import { useGraficoPipe } from "../hooks/useGraficoPipe";
import { useGraficoPipeOperacional } from "../hooks/useGraficoPipeOperacional";
import { useGraficoDescarte } from "../hooks/useGraficoDescarte";
import { useTabelaClientes } from "../hooks/useTabelaClientes";
import { useRankingEmpreendimentosDataset } from "../hooks/useRankingEmpreendimentosDataset";
import RankingEmpreendimentosCard from "../components/dashboard/RankingEmpreendimentosCard";
import GoogleGoiasMapCard from "../components/dashboard/GoogleGoiasMapCard";

const PIPE_STAGE_CONFIG = [
  { stageId: "C26:NEW", label: "Lead" },
  { stageId: "C26:EXECUTING", label: "Entrevista Realizada" },
  { stageId: "C26:UC_CZO1G1", label: "Simulação Enviada" },
  { stageId: "C26:PREPARATION", label: "Retornar" },
  { stageId: "C26:PREPAYMENT_INVOIC", label: "Sem Contato" },
  { stageId: "C26:UC_300GZF", label: "Standby" },
  { stageId: "LOSE", label: "Descarte" },
  { stageId: "C26:LOSE", label: "Descarte" },
  {stageId: "UC_JJV3IE", label: "Repescagem"},
  {stageId: "UC_EVVWPI", label: "Finalizados"},
  {stageId: "UC_5NN4RE", label: "CheckList"},
  {stageId: "FINAL_INVOICE", label: "Emissão de Contrato"},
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
};
const GOOGLE_MAPS_API_KEY = String(
  process.env.REACT_APP_GOOGLE_MAPS_API_KEY ||
    process.env.REACT_APP_API_GOOGLE_MAPS_KEY ||
    process.env.VITE_API_GOOGLE_MAPS_KEY ||
    ""
).trim();
const GOOGLE_MAPS_MAP_ID = "DEMO_MAP_ID";
const BRAZIL_STATES_GEOJSON_URL =
  "https://raw.githubusercontent.com/codeforamerica/click_that_hood/master/public/data/brazil-states.geojson";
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

function loadGoogleMapsJsApi(apiKey, libraries = ["marker"]) {
  const w = window;
  const requestedLibs = Array.from(new Set(["maps", ...libraries.filter(Boolean)]));

  const ensureImportedLibraries = async () => {
    const mapsNs = w.google?.maps;
    if (!mapsNs) throw new Error("google.maps não disponível após carregar script.");
    if (typeof mapsNs.importLibrary === "function") {
      for (const lib of requestedLibs) await mapsNs.importLibrary(lib);
    }
    if (typeof mapsNs.Map !== "function") {
      throw new Error("google.maps.Map indisponível após inicialização da API.");
    }
  };

  if (w.google?.maps) return ensureImportedLibraries();
  if (w.__gmapsPromise) return w.__gmapsPromise;

  w.__gmapsPromise = new Promise((resolve, reject) => {
    const finish = () => ensureImportedLibraries().then(resolve).catch(reject);
    const existing = document.querySelector('script[data-gmaps-js="1"]');

    if (existing) {
      if (w.google?.maps) return finish();
      existing.addEventListener("load", finish, { once: true });
      existing.addEventListener("error", () => reject(new Error("Falha ao carregar o script do Google Maps")), {
        once: true,
      });
      return;
    }

    w.gm_authFailure = () => {
      reject(
        new Error(
          "Falha de autenticação do Google Maps (API key inválida/restrita ou billing/serviços não habilitados)."
        )
      );
    };

    const s = document.createElement("script");
    s.setAttribute("data-gmaps-js", "1");
    s.async = true;
    s.defer = true;
    const callbackName = `__gmapsInit_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    w[callbackName] = () => {
      try {
        finish();
      } finally {
        try {
          delete w[callbackName];
        } catch {
          w[callbackName] = undefined;
        }
      }
    };
    const libs = libraries.length ? `&libraries=${encodeURIComponent(libraries.join(","))}` : "";
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly${libs}&loading=async&callback=${encodeURIComponent(callbackName)}`;
    s.onerror = () => reject(new Error("Não foi possível carregar o Google Maps JS API"));
    document.head.appendChild(s);
  });

  return w.__gmapsPromise.catch((err) => {
    w.__gmapsPromise = null;
    throw err;
  });
}

function extendBoundsFromGeometry(geometry, bounds) {
  if (!geometry) return;
  if (geometry.getType && geometry.getType() === "Point") {
    bounds.extend(geometry.get());
    return;
  }
  if (geometry.getArray) {
    for (const item of geometry.getArray()) extendBoundsFromGeometry(item, bounds);
    return;
  }
  if (geometry.type && geometry.coordinates) {
    const walk = (coords) => {
      if (!Array.isArray(coords)) return;
      if (typeof coords[0] === "number" && typeof coords[1] === "number") {
        bounds.extend({ lat: coords[1], lng: coords[0] });
        return;
      }
      coords.forEach(walk);
    };
    walk(geometry.coordinates);
  }
}

function isGoiasFeature(feature) {
  let found = false;
  try {
    feature.forEachProperty?.((v) => {
      if (found) return;
      const s = String(v ?? "").trim();
      if (!s) return;
      const n = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
      if (n === "GO" || n === "GOIAS" || n.includes("GOIAS")) found = true;
    });
  } catch {}
  return found;
}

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

function GoogleGoiasMap({ apiKey, mapId = GOOGLE_MAPS_MAP_ID, markers = [] }) {
  const mapDivRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const infoRef = useRef(null);
  const infoWindowStyleRef = useRef(null);
  const [status, setStatus] = useState("Carregando Google Maps...");
  const [viewMode, setViewMode] = useState("map");
  const [mapReady, setMapReady] = useState(false);
  const hasValidMapId = Boolean(mapId && mapId !== "DEMO_MAP_ID");

  const escapeHtml = (s) =>
    String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const buildInfoWindowHtml = (label, lat, lng) => `
    <div style="min-width:190px;padding:10px 12px 9px;font-family:Inter,Segoe UI,Arial,sans-serif;color:#0B1220;">
      <div style="font-size:15px;font-weight:800;line-height:1.2;margin:0 0 4px;">${escapeHtml(label)}</div>
      <div style="font-size:12px;font-weight:600;color:#64748B;line-height:1.2;">${lat.toFixed(6)}, ${lng.toFixed(6)}</div>
    </div>
  `;

  useEffect(() => {
    if (infoWindowStyleRef.current) return;
    const style = document.createElement("style");
    style.setAttribute("data-gmaps-iw-fix", "1");
    style.textContent = `
      .gm-style .gm-style-iw-c { border-radius: 12px !important; padding: 0 !important; box-shadow: 0 8px 22px rgba(2, 6, 23, 0.18) !important; }
      .gm-style .gm-style-iw-d { overflow: hidden !important; }
      .gm-style .gm-style-iw button.gm-ui-hover-effect {
        top: 6px !important; right: 6px !important; width: 22px !important; height: 22px !important;
        opacity: 1 !important; border-radius: 999px !important; border: 1px solid rgba(2, 6, 23, 0.18) !important;
        background: #ffffff !important; box-shadow: 0 1px 4px rgba(2, 6, 23, 0.14) !important;
      }
      .gm-style .gm-style-iw button.gm-ui-hover-effect span {
        width: 12px !important; height: 12px !important; margin: 5px !important; background-size: 12px 12px !important;
        filter: contrast(1.45) brightness(0.45) !important;
      }
    `;
    document.head.appendChild(style);
    infoWindowStyleRef.current = style;
    return () => {
      if (infoWindowStyleRef.current?.parentNode) infoWindowStyleRef.current.parentNode.removeChild(infoWindowStyleRef.current);
      infoWindowStyleRef.current = null;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setMapReady(false);
        if (!apiKey) {
          setStatus("Configure REACT_APP_GOOGLE_MAPS_API_KEY para carregar o mapa.");
          return;
        }
        await loadGoogleMapsJsApi(apiKey, ["marker"]);
        if (cancelled) return;
        const g = window.google;
        if (!g?.maps || !mapDivRef.current) return;

        if (!mapRef.current) {
          const map = new g.maps.Map(mapDivRef.current, {
            center: { lat: -16.6869, lng: -49.2648 },
            zoom: 7,
            mapTypeId: viewMode === "map" ? "roadmap" : "satellite",
            mapTypeControl: false,
            fullscreenControl: true,
            streetViewControl: true,
            zoomControl: true,
            rotateControl: true,
            gestureHandling: "greedy",
            clickableIcons: false,
            ...(hasValidMapId ? { mapId } : {}),
          });
          mapRef.current = map;
          infoRef.current = new g.maps.InfoWindow({ maxWidth: 250 });
          setMapReady(true);

          map.data.loadGeoJson(BRAZIL_STATES_GEOJSON_URL, null, (features) => {
            try {
              for (const f of features) {
                if (!isGoiasFeature(f)) map.data.remove(f);
              }
              map.data.setStyle({
                strokeColor: "#0EA5E9",
                strokeOpacity: 0.95,
                strokeWeight: 3,
                fillColor: "#22C55E",
                fillOpacity: 0.08,
              });
              const bounds = new g.maps.LatLngBounds();
              map.data.forEach((f) => extendBoundsFromGeometry(f.getGeometry?.(), bounds));
              if (!bounds.isEmpty?.() && map.fitBounds) {
                map.fitBounds(bounds, { top: 24, right: 24, bottom: 24, left: 24 });
              }
              setStatus("Pronto!");
            } catch (e) {
              console.warn("[GOIAS GEOJSON]", e);
            }
          });
        } else {
          setMapReady(true);
          setStatus("Pronto!");
        }
      } catch (e) {
        console.error("[GoogleMapsJS]", e);
        setStatus(`Erro ao carregar Google Maps: ${e?.message || "desconhecido"}`);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [apiKey, mapId, hasValidMapId, viewMode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    try {
      map.setMapTypeId(viewMode === "map" ? "roadmap" : "satellite");
      map.setTilt?.(viewMode === "satellite3d" ? 45 : 0);
    } catch {}
  }, [viewMode]);

  useEffect(() => {
    if (!mapReady) return;
    const map = mapRef.current;
    const g = window.google;
    if (!map || !g?.maps) return;

    for (const mk of markersRef.current) {
      try {
        mk.map = null;
        mk.setMap?.(null);
      } catch {}
    }
    markersRef.current = [];
    const info = infoRef.current;
    const createSvgIcon = (color = "#10B981") => ({
      path: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z",
      fillColor: color,
      fillOpacity: 1,
      strokeColor: "#FFFFFF",
      strokeWeight: 2,
      scale: 1.2,
      anchor: new g.maps.Point(12, 24),
    });

    for (const m of markers) {
      const lat = Number(m.lat);
      const lng = Number(m.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
      const pos = { lat, lng };
      let markerObj = null;
      const AdvancedMarker = g.maps.marker?.AdvancedMarkerElement;
      const Pin = g.maps.marker?.PinElement;

      if (hasValidMapId && AdvancedMarker && Pin) {
        const pin = new Pin({
          background: m.color || "#10B981",
          borderColor: "#FFFFFF",
          glyphColor: "#FFFFFF",
          glyph: (m.label || "•").slice(0, 1).toUpperCase(),
        });
        markerObj = new AdvancedMarker({ map, position: pos, title: m.label, content: pin.element });
        markerObj.addListener?.("gmp-click", () => {
          info?.setContent?.(buildInfoWindowHtml(String(m.label || "Sem título"), lat, lng));
          info?.open?.({ map, anchor: markerObj });
        });
      } else {
        markerObj = new g.maps.Marker({ map, position: pos, title: m.label, icon: createSvgIcon(m.color) });
        markerObj.addListener?.("click", () => {
          info?.setContent?.(buildInfoWindowHtml(String(m.label || "Sem título"), lat, lng));
          info?.open?.({ map, anchor: markerObj });
        });
      }
      markersRef.current.push(markerObj);
    }
  }, [markers, mapReady, hasValidMapId]);

  return (
    <Card style={{ minHeight: 560, padding: 0, overflow: "hidden", border: "1px solid rgba(2,6,23,0.06)" }}>
      <div style={{ position: "relative", height: 550, width: "100%" }}>
        <div ref={mapDivRef} style={{ width: "100%", height: "100%" }} />
        <div
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            display: "flex",
            gap: 8,
            alignItems: "center",
            background: "rgba(255,255,255,0.92)",
            borderRadius: 12,
            padding: "6px 8px",
          }}
        >
          <button
            onClick={() => setViewMode("map")}
            style={{
              border: "none",
              borderRadius: 10,
              padding: "7px 10px",
              fontWeight: 700,
              cursor: "pointer",
              background: viewMode === "map" ? "rgba(0,58,93,0.12)" : "#f1f5f9",
            }}
          >
            Mapa
          </button>
          <button
            onClick={() => setViewMode("satellite3d")}
            style={{
              border: "none",
              borderRadius: 10,
              padding: "7px 10px",
              fontWeight: 700,
              cursor: "pointer",
              background: viewMode === "satellite3d" ? "rgba(0,58,93,0.12)" : "#f1f5f9",
            }}
          >
            Satélite + 3D
          </button>
        </div>
        {!mapReady && (
          <div style={{ position: "absolute", bottom: 12, left: 12, background: "rgba(255,255,255,0.92)", padding: "6px 10px", borderRadius: 8, fontSize: 12, color: "#475569" }}>
            {status}
          </div>
        )}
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

function KPICard({
  icon,
  label,
  value,
  qty,
  delta,
  up,
  rows = [],
  loading = false,
  sheetTitle = "Propostas",
  dateField = "datE_MODIFY",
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
          dateValue: formatDealDate(getFieldValue(row, dateField)),
        })),
    [rows, label, dateField]
  );
  const hasRows = mappedRows.length > 0;
  const handleValueCommand = (event) => {
    const isCommandPressed = event.ctrlKey || event.metaKey;
    if (!isCommandPressed) return;
    if (loading || !hasRows) return;
    setShowSheet((prev) => !prev);
  };

  return (
    <Card style={{}}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ background: "var(--blue-light)", borderRadius: 8, padding: "6px 8px", fontSize: 16 }}>{icon}</span>
          <span style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500 }}>{label}</span>
        </div>
        <span style={{
          fontSize: 11, fontWeight: 700,
          color: up ? "var(--green-text)" : "var(--red-text)",
          background: up ? "var(--green-light)" : "var(--red-light)",
          borderRadius: 20, padding: "2px 8px",
        }}>
          {up ? "▲" : "▼"} {delta}
        </span>
      </div>

      {/* Valor principal */}
      <div
        onClick={handleValueCommand}
        title={hasRows ? "Segure Ctrl e clique para abrir/fechar a planilha" : "Sem propostas para exibir"}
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

      {/* Footer: quantidade + sparkline */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 2 }}>Quantidade</div>
          <div style={{ fontSize: 12, fontWeight: 700, color: "var(--blue)" }}>{qty}</div>
        </div>
        <Sparkline up={up} />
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
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Stage ID</th>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Data</th>
                </tr>
              </thead>
              <tbody>
                {mappedRows.map((row) => (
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

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#1e293b", color: "white", borderRadius: 8, padding: "8px 12px", fontSize: 12 }}>
      <div style={{ fontWeight: 600 }}>{label} 2024</div>
      <div>${(payload[0].value * 70).toLocaleString()}</div>
    </div>
  );
};
function GaugeCard({ percent, value, count, rows = [], loading = false, dateField = "datE_MODIFY" }) {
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
          dateValue: formatDealDate(getFieldValue(row, dateField)),
        })),
    [rows, dateField]
  );
  const hasRows = mappedRows.length > 0;
  const handleValueCommand = (event) => {
    const isCommandPressed = event.ctrlKey || event.metaKey;
    if (!isCommandPressed) return;
    if (loading || !hasRows) return;
    setShowSheet((prev) => !prev);
  };

  const r = 54;
  const circ = Math.PI * r; // semicÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â­rculo
  const fill = (percent / 100) * circ;

  return (
    <Card style={{}}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ background: "var(--blue-light)", borderRadius: 8, padding: "6px 8px", fontSize: 16 }}>{"\u{1F3E0}"}</span>
          <span style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500 }}>Em andamento</span>
        </div>

      </div>

      <div style={{ display: "flex", justifyContent: "center", margin: "4px 0 0" }}>
        <svg width="130" height="72" viewBox="0 0 130 72">
         {/* Trilha */}
<path
  d="M 10 70 A 55 55 0 0 1 120 70"
  fill="none" stroke="#dbeafe" strokeWidth="18" strokeLinecap="round"
/>
{/* Progresso */}
<path
  d="M 10 70 A 55 55 0 0 1 120 70"
  fill="none" stroke="#3b82f6" strokeWidth="18" strokeLinecap="round"
  strokeDasharray={`${(percent / 100) * 172} 172`}
/>
          {/* Texto % */}
          <text x="65" y="62" textAnchor="middle" fontSize="18" fontWeight="700" fill="#3b82f6">
            {percent}%
          </text>
        </svg>
      </div>

      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 8, marginTop: 6 }}>
        <span
          onClick={handleValueCommand}
          title={hasRows ? "Segure Ctrl e clique para abrir/fechar a planilha" : "Sem propostas para exibir"}
          style={{ fontSize: 20, color: "#000", cursor: loading || !hasRows ? "default" : "pointer", userSelect: "none" }}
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
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Stage ID</th>
                  <th style={{ textAlign: "left", padding: "7px 10px", fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>Data</th>
                </tr>
              </thead>
              <tbody>
                {mappedRows.map((row) => (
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

function FunnelChart({ data }) {
  const fmt = v => {
    if (v >= 1000000) return `R$ ${(v / 1000000).toFixed(1)} mi`;
    if (v >= 1000)    return `R$ ${(v / 1000).toFixed(1)} mil`;
    return `R$ 0,00`;
  };

  const total = data.length;

  return (
    <Card>
      <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Funil</div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
        {data.map((item, i) => {
          const topW     = 100 - (i / total) * 68;
          const botW     = 100 - ((i + 1) / total) * 68;
          const t        = i / (total - 1);
          const r        = Math.round(0   + 179 * t);
          const g        = Math.round(58  + 154 * t);
          const b        = Math.round(93  + 139 * t);
          const color    = `rgb(${r},${g},${b})`;
          const textColor = t > 0.5 ? "#003a5d" : "white";
          const leftClip  = ((topW - botW) / 2 / topW) * 100;
          const rightClip = 100 - leftClip;

          return (
            <div key={item.fase}
              title={`${item.fase}: ${fmt(item.total)} | ${item.qty}`}
              style={{
                width: `${topW}%`, height: 40, background: color,
                clipPath: `polygon(${leftClip.toFixed(1)}% 100%, ${rightClip.toFixed(1)}% 100%, 100% 0%, 0% 0%)`,
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "default", transition: "filter 0.15s",
              }}
              onMouseEnter={e => e.currentTarget.style.filter = "brightness(1.12)"}
              onMouseLeave={e => e.currentTarget.style.filter = "none"}
            >
              <span style={{
                fontSize: 11, fontWeight: 600, color: textColor,
                whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                maxWidth: "90%", userSelect: "none",
              }}>
                  {item.qty} · {fmt(item.total)}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function DonutBancos({ data }) {
  const [active, setActive] = useState(null);
  const total = data.reduce((s, d) => s + d.qty, 0);
  const item  = active ?? data[0];

  return (
    <Card>
      <SectionHeader title="Distribuição por Banco" />
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>

        {/* Donut */}
        <div style={{ position: "relative", flexShrink: 0 }}>
          <PieChart width={180} height={180}>
            <Pie
              data={data}
              cx={90} cy={90}
              innerRadius={54} outerRadius={80}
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
              style={{
                display: "flex", alignItems: "center", gap: 8,
                cursor: "pointer", opacity: active && active.name !== d.name ? 0.4 : 1,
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
    </Card>
  );
}


function BarraPipe({ data }) {
  const visibleData = (data || []).filter((item) => Number(item?.qty) > 0);
  const fmt = v => v >= 1000000
    ? `R$ ${(v/1000000).toFixed(1)}mi`
    : `R$ ${(v/1000).toFixed(0)}k`;

  return (
    <Card style={{ flex: 2 }}>
      <SectionHeader title="LEAD" />
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={visibleData} barSize={28} margin={{ top: 4, right: 8, left: 0, bottom: 60 }}>
          <XAxis
            dataKey="label"
            axisLine={false} tickLine={false}
            tick={{ fontSize: 10, fill: "#94a3b8" }}
            angle={-35} textAnchor="end" interval={0}
          />
          <YAxis
            axisLine={false} tickLine={false}
            tick={{ fontSize: 10, fill: "#94a3b8" }}
            tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}
          />
        <Tooltip
  formatter={(v, _, props) => [
    `${props.payload.qty} negócios · ${fmt(props.payload.total)}`,
    props.payload.label,
  ]}
  contentStyle={{
    background: "white",
    border: "1px solid var(--border-light)",
    borderRadius: 8,
    color: "var(--text-primary)",
    fontSize: 12,
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  }}
  labelStyle={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}
  itemStyle={{ color: "var(--text-secondary)" }}
          cursor={{ fill: "var(--border-light)" }}
/>
          <Bar dataKey="qty" radius={[6, 6, 0, 0]}>
            {visibleData.map((entry, i) => (
              <Cell key={i} fill={entry.descarte ? "#ef4444" : "#003a5d"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}


function DescartePorMotivo({ data }) {
  const { total, items } = data;
  const max = items[0]?.qty || 1;

  const fmt = v => v.toLocaleString("pt-BR", {
    style: "currency", currency: "BRL", maximumFractionDigits: 2,
  });

  return (
    <Card style={{ flex: 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div style={{ fontSize: 15, fontWeight: 700 }}>Descarte por Motivo</div>
        <div style={{
          display: "flex", alignItems: "center", gap: 6,
          background: "var(--red-light)", color: "var(--red-text)",
          borderRadius: 8, padding: "4px 10px", fontSize: 12, fontWeight: 600,
        }}>
          ?? Total: {total}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {items.map((item, i) => {
          const pct = (item.qty / max) * 100;
          return (
            <div key={item.motivo}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                <span style={{ color: "var(--text-secondary)", fontWeight: 500 }}>{item.motivo}</span>
                <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>
                  {item.qty} · {fmt(item.total)}
                </span>
              </div>
              <div style={{ height: 8, background: "var(--border-light)", borderRadius: 99 }}>
                <div style={{
                  height: 8, borderRadius: 99,
                  width: `${pct}%`,
                  background: i === 0
                    ? "linear-gradient(90deg, #ef4444, #f87171)"
                    : i === 1
                    ? "linear-gradient(90deg, #f97316, #fb923c)"
                    : "linear-gradient(90deg, #3b82f6, #60a5fa)",
                  transition: "width 0.6s ease",
                }} />
              </div>
            </div>
          );
        })}

        {items.length === 0 && (
          <div style={{ textAlign: "center", padding: "20px 0", color: "var(--text-muted)", fontSize: 13 }}>
            Nenhum descarte encontrado
          </div>
        )}
      </div>
    </Card>
  );
}

function TabelaClientes({ data, expanded, onToggleExpand, canExpand }) {
  return (
    <Card style={{ flex: 2 }}>
      <SectionHeader title="Clientes" action={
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
          {expanded ? "Ver menos ?" : "Ver mais ?"}
        </button>
      } />
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
       <thead>
  <tr style={{ borderBottom: "1px solid var(--border-light)" }}>
    {["Cliente", "Valor", "Status", "Banco", "Último Comentário"].map(h => (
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
      <td style={{ padding: "11px 12px", fontSize: 12, color: "var(--text-secondary)" }}>{row.banco}</td>
      <td style={{ padding: "11px 12px", fontSize: 12, color: "var(--text-secondary)", maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {row.comentario}
      </td>
    </tr>
  ))}
</tbody>
      </table>
    </Card>
  );
}

export default function DashboardPage() {
  const [chartPeriod, setChartPeriod] = useState("Monthly");
  const [clientesExpanded, setClientesExpanded] = useState(false);
  const [selectedAnalista, setSelectedAnalista] = useState("all");
  const [periodStartDate, setPeriodStartDate] = useState("");
  const [periodEndDate, setPeriodEndDate] = useState("");
  const [selectedEmpreendimentoId, setSelectedEmpreendimentoId] = useState("all");
  const navigate = useNavigate();
  
 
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

  useEffect(() => {
    if (selectedAnalista === "all") return;
    const stillExists = analistasOptions.some((option) => option.value === selectedAnalista);
    if (!stillExists) setSelectedAnalista("all");
  }, [analistasOptions, selectedAnalista]);

  const negociosFiltradosPorAnalista = useMemo(() => {
    if (selectedAnalista === "all") return negocios;
    return (negocios || []).filter((deal) => normalizeFilterKey(getAnalistaLabel(deal)) === selectedAnalista);
  }, [negocios, selectedAnalista]);

  const createDateBounds = useMemo(() => {
    let minDate = null;
    let maxDate = null;

    for (const deal of negociosFiltradosPorAnalista || []) {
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
  }, [negociosFiltradosPorAnalista]);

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

    if (!start && !end) return negociosFiltradosPorAnalista;

    let min = start;
    let max = end;
    if (min && max && min > max) {
      min = end;
      max = start;
    }

    return (negociosFiltradosPorAnalista || []).filter((deal) => {
      const createdAt = parseDateFromDeal(deal?.datE_CREATE);
      if (!createdAt) return false;
      if (min && createdAt < min) return false;
      if (max && createdAt > max) return false;
      return true;
    });
  }, [negociosFiltradosPorAnalista, periodStartDate, periodEndDate]);

  //cards
  const abertura = useKpiAbertura(negociosFiltrados);
  const emAndamento = useKpiEmAndamento(negociosFiltrados);
  const aprovado = useKpiAprovado(negociosFiltrados);
  const emitido = useKpiEmitido(negociosFiltrados);

  //visÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â£o volume por banco
  const bancos = useGraficoBancos(negociosFiltrados);

  //visÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â£o pipe
  const pipe = useGraficoPipe(negociosFiltrados);

  //visÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â£o funil
  const pipeOperacional = useGraficoPipeOperacional(negociosFiltrados);

  //visÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â£o descarte
  const descarte = useGraficoDescarte(negociosFiltrados)

  //tabela clientes
  const clientesLimit = clientesExpanded ? Number.POSITIVE_INFINITY : 8;
  const clientes = useTabelaClientes(negociosFiltrados, clientesLimit);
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
      )}      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <input
          type="date"
          value={periodStartDate}
          min={createDateBounds?.min || undefined}
          max={createDateBounds?.max || undefined}
          onChange={(e) => setPeriodStartDate(e.target.value)}
          style={{
            minWidth: 230,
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
            minWidth: 230,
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
            minWidth: 230,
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
            minWidth: 260,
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
            <option value="all">Empreendimento - Todos</option>
            {empreendimentoOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.id} - {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      {/* Promo + KPI row */}
      <div style={{ display: "flex", gap: 16, marginBottom: 16, flexWrap: "wrap" }}>
      <RankingEmpreendimentosCard dataset={rankingEmpreendimentosDataset} showProposalCountLine />
        {/* KPI Cards */}
              
     <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, flex: 1 }}>
  <KPICard
    icon={"\u{1F4B0}"}
    label="Abertura"
    value={loading ? "..." : abertura.formatted}
    qty={loading ? "-" : abertura.qty}
    delta=""
    up={true}
    rows={abertura.filtered ?? []}
    loading={loading}
    sheetTitle="Propostas em abertura"
    dateField="datE_CREATE"
  />
  <GaugeCard
    percent={emAndamento.percent}
    value={emAndamento.formatted}
    count={emAndamento.qty}
    rows={emAndamento.filtered ?? []}
    loading={loading}
    dateField="datE_MODIFY"
  />
  <KPICard
    icon={"\u{1F3E2}"}
    label="Aprovado"
    value={loading ? "..." : aprovado.formatted}
    qty={loading ? "-" : aprovado.qty}
    delta={loading ? "" : aprovado.delta}
    up={true}
    rows={aprovado.filtered ?? []}
    loading={loading}
    sheetTitle="Propostas aprovadas"
    dateField={["uF_CRM_1741716991", "UF_CRM_1741716991"]}
  />
  <KPICard
    icon={"\u2705"}
    label="Emitido"
    value={loading ? "..." : emitido.formatted}
    qty={loading ? "-" : emitido.qty}
   delta={loading ? "" : emitido.delta}
    up={true}
    rows={emitido.filtered ?? []}
    loading={loading}
    sheetTitle="Propostas emitidas"
    dateField={["uF_CRM_1741715854", "UF_CRM_1741715854"]}
  />
</div>
      </div>



      {/* Charts row */}
      <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
        {/* Bar Chart */}

 {/* Donut Chart */}
       <DonutBancos data={bancos} />

      
      <BarraPipe data={pipe} />


       
      </div>
   


 {/* Descarte + FinalizaÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â§ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Âµes */}
    <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
 {/* PIPE Operacional */}
        <div style={{ flex: 1, minWidth: 320 }}>
          <FunnelChart data={pipeOperacional} />
        </div>

      {/* Descarte por Motivo */}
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
        <div style={{ display: "flex", gap: 16 }}>
          <TabelaClientes
            data={clientes}
            expanded={clientesExpanded}
            canExpand={canExpandClientes}
            onToggleExpand={() => setClientesExpanded((prev) => !prev)}
          />
        </div>
      </div>
     
    </PageWrapper>
  );
}






