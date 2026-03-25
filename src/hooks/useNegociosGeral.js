import { useEffect, useState } from "react";
import { fetchNegocios } from "../services/api";

const DEFAULT_EMPREENDIMENTO_IDS = [
  1136, 1138, 1148, 1152, 1154, 1156, 1158, 1160, 1162, 1164, 1166,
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

export function useNegociosGeral() {
  const [negocios, setNegocios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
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
          const uniqueById = new Map();
          for (const item of fulfilled) {
            const empId = String(item?.__empreendimentoIdBitrix || "sem-emp");
            const dealId = item?.id != null ? String(item.id) : "";
            const fallback = `${item?.title || "sem-titulo"}-${item?.datE_CREATE || ""}`;
            const key = `${empId}::${dealId || fallback}`;
            uniqueById.set(key, item);
          }
          setNegocios(Array.from(uniqueById.values()));
          setError(null);
          return;
        }

        const firstError = results.find((r) => r.status === "rejected");
        setNegocios([]);
        setError(firstError?.reason || new Error("Falha ao carregar dados gerais."));
      })
      .catch((err) => {
        if (cancelled) return;
        setNegocios([]);
        setError(err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { negocios, loading, error };
}
