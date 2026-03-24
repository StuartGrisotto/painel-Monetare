import { useEffect, useState } from "react";
import { fetchEmpreendimento } from "../services/api";

export function useEmpreendimento(idBitrix) {
  const [empreendimento, setEmpreendimento] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    if (!idBitrix) {
      setEmpreendimento(null);
      setError(null);
      setLoading(false);
      return () => {
        cancelled = true;
      };
    }

    setLoading(true);
    setError(null);

    fetchEmpreendimento(idBitrix)
      .then((data) => {
        if (cancelled) return;
        setEmpreendimento(data);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err);
        setEmpreendimento(null);
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [idBitrix]);

  return { empreendimento, loading, error };
}
