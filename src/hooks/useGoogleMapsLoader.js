const BRAZIL_STATES_GEOJSON_URL =
  "https://raw.githubusercontent.com/codeforamerica/click_that_hood/master/public/data/brazil-states.geojson";

export function getBrazilStatesGeoJsonUrl() {
  return BRAZIL_STATES_GEOJSON_URL;
}

export function loadGoogleMapsJsApi(apiKey, libraries = ["marker"]) {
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

export function extendBoundsFromGeometry(geometry, bounds) {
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

export function isGoiasFeature(feature) {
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

