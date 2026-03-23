import { useState, useEffect } from "react";
import { fetchNegocios } from "../services/api";

export function useNegocios(idBitrix) {
  const [negocios, setNegocios] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  useEffect(() => {
    if (!idBitrix) return;
    setLoading(true);
    fetchNegocios(idBitrix)
      .then(setNegocios)
      .catch(setError)
      .finally(() => setLoading(false));
  }, [idBitrix]);

  return { negocios, loading, error };
}