import { useState, useEffect } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../features/auth/firebaseAuth";
import { useAuth } from "../features/auth/AuthContext";

export function useUsuario() {
  const { currentUser, isLoading: loadingAuth } = useAuth();
  const [usuario, setUsuario] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (loadingAuth) return;
    if (!currentUser) { setUsuario(null); setLoading(false); return; }

    getDoc(doc(db, "users", currentUser.uid))
      .then(snap => {
        if (snap.exists()) setUsuario(snap.data());
      })
      .finally(() => setLoading(false));
  }, [currentUser, loadingAuth]);

  return { usuario, loading };
}