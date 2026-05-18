import { useEffect, useRef, useState } from "react";
import { Card } from "../shared";
import { useIsMobile } from "../../hooks/useIsMobile";
import {
  loadGoogleMapsJsApi,
  getBrazilStatesGeoJsonUrl,
  isGoiasFeature,
  extendBoundsFromGeometry,
} from "../../hooks/useGoogleMapsLoader";

const DEFAULT_MAP_ID = "DEMO_MAP_ID";

export default function GoogleGoiasMapCard({ apiKey, mapId = DEFAULT_MAP_ID, markers = [] }) {
  const isMobile = useIsMobile();
  const mapDivRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const infoRef = useRef(null);
  const goiasBoundsAppliedRef = useRef(false);
  const [status, setStatus] = useState("Carregando Google Maps...");
  const [mapReady, setMapReady] = useState(false);
  const hasValidMapId = Boolean(mapId && mapId !== DEFAULT_MAP_ID);

  const escapeHtml = (s) =>
    String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const buildInfoWindowHtml = (label, lat, lng) => `
    <div style="min-width:190px;padding:10px 12px 9px;font-family:Inter,Segoe UI,Arial,sans-serif;color:#0B1220;">
      <div style="font-size:15px;font-weight:800;line-height:1.2;margin:0 0 4px;">${escapeHtml(label)}</div>
      <div style="font-size:12px;font-weight:600;color:#64748B;line-height:1.2;">${lat.toFixed(6)}, ${lng.toFixed(6)}</div>
    </div>
  `;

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

        const baseOptions = {
          center: { lat: -16.6869, lng: -49.2648 },
          zoom: 7,
          mapTypeId: "roadmap",
          fullscreenControl: true,
          streetViewControl: true,
          zoomControl: true,
          rotateControl: true,
          gestureHandling: "greedy",
          clickableIcons: false,
          ...(hasValidMapId ? { mapId } : {}),
        };

        if (!mapRef.current) {
          mapRef.current = new g.maps.Map(mapDivRef.current, baseOptions);
          infoRef.current = new g.maps.InfoWindow({ maxWidth: 250 });
        } else {
          mapRef.current.setOptions(baseOptions);
        }

        if (!goiasBoundsAppliedRef.current) {
          const map = mapRef.current;
          map.data.loadGeoJson(getBrazilStatesGeoJsonUrl(), null, (features) => {
            const goiasBounds = new g.maps.LatLngBounds();
            for (const feature of features) {
              if (isGoiasFeature(feature)) {
                extendBoundsFromGeometry(feature.getGeometry?.(), goiasBounds);
              } else {
                map.data.remove(feature);
              }
            }

            map.data.setStyle({
              clickable: false,
              strokeColor: "#003a5b",
              strokeOpacity: 1,
              strokeWeight: 3,
              fillOpacity: 0,
            });

            if (!goiasBounds.isEmpty?.() && map.fitBounds) {
              map.fitBounds(goiasBounds, { top: 24, right: 24, bottom: 24, left: 24 });
              goiasBoundsAppliedRef.current = true;
            }
          });
        }

        setMapReady(true);
        setStatus("Pronto!");
      } catch (e) {
        console.error("[GoogleMapsJS]", e);
        setStatus(`Erro ao carregar Google Maps: ${e?.message || "desconhecido"}`);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [apiKey, mapId, hasValidMapId]);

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
          glyph: (m.label || "*").slice(0, 1).toUpperCase(),
        });
        markerObj = new AdvancedMarker({ map, position: pos, title: m.label, content: pin.element });
        markerObj.addListener?.("gmp-click", () => {
          info?.setContent?.(buildInfoWindowHtml(String(m.label || "Sem titulo"), lat, lng));
          info?.open?.({ map, anchor: markerObj });
        });
      } else {
        markerObj = new g.maps.Marker({ map, position: pos, title: m.label, icon: createSvgIcon(m.color) });
        markerObj.addListener?.("click", () => {
          info?.setContent?.(buildInfoWindowHtml(String(m.label || "Sem titulo"), lat, lng));
          info?.open?.({ map, anchor: markerObj });
        });
      }

      markersRef.current.push(markerObj);
    }
  }, [markers, mapReady, hasValidMapId]);

  return (
    <Card style={{ minHeight: isMobile ? 360 : 560, padding: 0, overflow: "hidden", border: "1px solid rgba(2,6,23,0.06)" }}>
      <div style={{ position: "relative", height: isMobile ? 360 : 550, width: "100%" }}>
        <div ref={mapDivRef} style={{ width: "100%", height: "100%" }} />
        {!mapReady && (
          <div
            style={{
              position: "absolute",
              bottom: 12,
              left: 12,
              background: "rgba(255,255,255,0.92)",
              padding: "6px 10px",
              borderRadius: 8,
              fontSize: 12,
              color: "#475569",
            }}
          >
            {status}
          </div>
        )}
      </div>
    </Card>
  );
}
