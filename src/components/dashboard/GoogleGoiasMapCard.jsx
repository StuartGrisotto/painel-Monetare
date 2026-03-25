import { useEffect, useRef, useState } from "react";
import { Card } from "../shared";
import {
  loadGoogleMapsJsApi,
  extendBoundsFromGeometry,
  getBrazilStatesGeoJsonUrl,
  isGoiasFeature,
} from "../../hooks/useGoogleMapsLoader";

const DEFAULT_MAP_ID = "DEMO_MAP_ID";

export default function GoogleGoiasMapCard({ apiKey, mapId = DEFAULT_MAP_ID, markers = [] }) {
  const mapDivRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const infoRef = useRef(null);
  const infoWindowStyleRef = useRef(null);
  const [status, setStatus] = useState("Carregando Google Maps...");
  const [viewMode, setViewMode] = useState("map");
  const [mapReady, setMapReady] = useState(false);
  const hasValidMapId = Boolean(mapId && mapId !== DEFAULT_MAP_ID);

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
          setStatus("Configure REACT_APP_GOOGLE_MAPS_API_KEY e reinicie o npm start.");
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

          map.data.loadGeoJson(getBrazilStatesGeoJsonUrl(), null, (features) => {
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
