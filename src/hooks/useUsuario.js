import { useState, useEffect } from "react";
import { useAuth } from "../features/auth/AuthContext";
import { getCurrentUserRecordWithFallback } from "../features/auth/userDirectory";

export function useUsuario() {
  const { currentUser, isLoading: loadingAuth } = useAuth();
  const [usuario, setUsuario] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    if (loadingAuth) return;
    if (!currentUser) {
      setUsuario(null);
      setLoading(false);
      return () => {
        cancelled = true;
      };
    }

    setLoading(true);

    getCurrentUserRecordWithFallback(currentUser.uid)
      .then((profile) => {
        if (cancelled) return;
        setUsuario(profile);
      })
      .catch(() => {
        if (cancelled) return;
        setUsuario(null);
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentUser, loadingAuth]);

  return { usuario, loading };
}
