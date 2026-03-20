import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from "firebase/auth";
import { auth, hasFirebaseConfig } from "./firebaseAuth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    if (!hasFirebaseConfig || !auth) {
      setIsLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setIsAuthenticated(Boolean(user));
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  async function signIn(email, password) {
    if (!auth) {
      throw new Error("Firebase não configurado.");
    }
    await signInWithEmailAndPassword(auth, email, password);
  }

  async function signUp(email, password) {
    if (!auth) {
      throw new Error("Firebase não configurado.");
    }
    await createUserWithEmailAndPassword(auth, email, password);
  }

  async function signOut() {
    if (!auth) return;
    await firebaseSignOut(auth);
  }

  const value = useMemo(
    () => ({
      isAuthenticated,
      isLoading,
      currentUser,
      signIn,
      signUp,
      signOut,
      hasFirebaseConfig,
    }),
    [isAuthenticated, isLoading, currentUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth precisa ser usado dentro de AuthProvider.");
  }
  return context;
}
