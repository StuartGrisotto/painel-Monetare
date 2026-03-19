import { useState, useEffect } from "react";
import { fetchNegocios } from "../services/api";

export function useNegocios() {
  const [negocios, setNegocios] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  useEffect(() => {
    fetchNegocios()
      .then(setNegocios)
      .catch(setError)
      .finally(() => setLoading(false));
  }, []);

  return { negocios, loading, error };
}