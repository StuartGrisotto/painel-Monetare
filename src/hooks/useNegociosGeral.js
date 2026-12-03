import { useEffect, useState } from "react";
import { fetchNegocios } from "../services/api";

const DEFAULT_EMPREENDIMENTO_IDS = [
  1136, 1138, 1148, 1152, 1154, 1156, 1158, 1160, 1162, 1164, 1166, 1250, 1262,
];

function getConfiguredIds() {
  const raw = String(process.env.REACT_APP_ALL_EMPREENDIMENTOS_IDS || "").trim();
  if (!raw) return DEFAULT_EMPREENDIMENTO_IDS;

  const parsed = raw
    .split(",")
    .map((item) => Number(String(item).trim()))
    .filter((n) => Number.isInteger(n) && n > 0);

  return parsed.length ? [...new Set(parsed)] : DEFAULT_EMPREENDIMENTO_IDS;
}

export function useNegociosGeral(options = {}) {
  const refreshIntervalMs = Number(options?.refreshIntervalMs || 0);
  const refreshOnFocus = Boolean(options?.refreshOnFocus);
  const minFocusRefreshMs = Number(options?.minFocusRefreshMs || 1000);
  const [negocios, setNegocios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    let timeoutId = null;
    let inFlight = false;
    let lastStartedAt = 0;

    function clearScheduledLoad() {
      if (!timeoutId) return;
      window.clearTimeout(timeoutId);
      timeoutId = null;
    }

    function scheduleNextLoad() {
      if (cancelled || refreshIntervalMs <= 0) return;
      clearScheduledLoad();
      timeoutId = window.setTimeout(() => load(false), refreshIntervalMs);
    }

    function load(isInitial) {
      if (inFlight) return;
      inFlight = true;
      lastStartedAt = Date.now();
      clearScheduledLoad();

      if (isInitial) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }
      setError(null);

      const empreendimentoIds = getConfiguredIds();

      Promise.allSettled(empreendimentoIds.map((id) => fetchNegocios(id)))
        .then((results) => {
          if (cancelled) return;

          const fulfilled = results.flatMap((result, index) => {
            if (result.status !== "fulfilled") return [];
            const empreendimentoId = empreendimentoIds[index];
            return (result.value || []).map((deal) => ({
              ...deal,
              __empreendimentoIdBitrix: String(empreendimentoId),
            }));
          });

          if (fulfilled.length) {
            setNegocios(fulfilled);
            setError(null);
            return;
          }

          const firstError = results.find((r) => r.status === "rejected");
          if (isInitial) setNegocios([]);
          setError(firstError?.reason || new Error("Falha ao carregar dados gerais."));
        })
        .catch((err) => {
          if (cancelled) return;
          if (isInitial) setNegocios([]);
          setError(err);
        })
        .finally(() => {
          inFlight = false;
          if (cancelled) return;
          if (isInitial) {
            setLoading(false);
          } else {
            setRefreshing(false);
          }
          scheduleNextLoad();
        });
    }

    function handleFocusRefresh() {
      if (!refreshOnFocus || cancelled) return;
      if (Date.now() - lastStartedAt < minFocusRefreshMs) return;
      load(false);
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") handleFocusRefresh();
    }

    load(true);
    if (refreshOnFocus) {
      window.addEventListener("focus", handleFocusRefresh);
      document.addEventListener("visibilitychange", handleVisibilityChange);
    }

    return () => {
      cancelled = true;
      clearScheduledLoad();
      if (refreshOnFocus) {
        window.removeEventListener("focus", handleFocusRefresh);
        document.removeEventListener("visibilitychange", handleVisibilityChange);
      }
    };
  }, [refreshIntervalMs, refreshOnFocus, minFocusRefreshMs]);

  return { negocios, loading, refreshing, error };
}
