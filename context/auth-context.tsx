import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { apiLogin, apiSignup } from "@/constants/mock-api";

// Simple in-memory storage for demo (replace with AsyncStorage in production)
const storage: Record<string, string> = {};

const AsyncStorage = {
  getItem: async (key: string) => storage[key] || null,
  setItem: async (key: string, value: string) => {
    storage[key] = value;
  },
  removeItem: async (key: string) => {
    delete storage[key];
  },
};

const SESSION_DURATION = 30 * 60 * 1000; // 30 minutes

export type User = {
  id: string;
  email: string;
  name: string;
};

export type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  isSignedIn: boolean;
  signup: (email: string, password: string, name: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionExpiryTimer, setSessionExpiryTimer] = useState<NodeJS.Timeout | null>(null);

  // Initialize on mount
  useEffect(() => {
    bootstrapAsync();
  }, []);

  const bootstrapAsync = async () => {
    try {
      const userJson = await AsyncStorage.getItem("@user");
      const sessionExpiry = await AsyncStorage.getItem("@sessionExpiry");

      if (userJson && sessionExpiry) {
        const expiryTime = parseInt(sessionExpiry, 10);
        if (Date.now() < expiryTime) {
          setUser(JSON.parse(userJson));
          setupSessionTimer(expiryTime);
        } else {
          // Session expired
          await AsyncStorage.removeItem("@user");
          await AsyncStorage.removeItem("@sessionExpiry");
          setUser(null);
        }
      }
    } catch (e) {
      console.error("Failed to restore session", e);
    } finally {
      setIsLoading(false);
    }
  };

  const setupSessionTimer = useCallback((expiryTime: number) => {
    // Clear existing timer
    if (sessionExpiryTimer) {
      clearTimeout(sessionExpiryTimer);
    }

    const timeUntilExpiry = expiryTime - Date.now();
    const timer = setTimeout(() => {
      handleSessionExpiry();
    }, timeUntilExpiry);

    setSessionExpiryTimer(timer);
  }, [sessionExpiryTimer]);

  const handleSessionExpiry = useCallback(async () => {
    setUser(null);
    await AsyncStorage.removeItem("@user");
    await AsyncStorage.removeItem("@sessionExpiry");
  }, []);

  const signup = useCallback(async (email: string, password: string, name: string) => {
    const newUser = await apiSignup(email, password, name);

    const expiryTime = Date.now() + SESSION_DURATION;

    await AsyncStorage.setItem("@user", JSON.stringify(newUser));
    await AsyncStorage.setItem("@sessionExpiry", expiryTime.toString());

    setUser(newUser);
    setupSessionTimer(expiryTime);
  }, [setupSessionTimer]);

  const login = useCallback(async (email: string, password: string) => {
    const newUser = await apiLogin(email, password);

    const expiryTime = Date.now() + SESSION_DURATION;

    await AsyncStorage.setItem("@user", JSON.stringify(newUser));
    await AsyncStorage.setItem("@sessionExpiry", expiryTime.toString());

    setUser(newUser);
    setupSessionTimer(expiryTime);
  }, [setupSessionTimer]);

  const logout = useCallback(async () => {
    if (sessionExpiryTimer) {
      clearTimeout(sessionExpiryTimer);
    }
    await AsyncStorage.removeItem("@user");
    await AsyncStorage.removeItem("@sessionExpiry");
    setUser(null);
  }, [sessionExpiryTimer]);

  const refreshSession = useCallback(() => {
    if (user) {
      const expiryTime = Date.now() + SESSION_DURATION;
      AsyncStorage.setItem("@sessionExpiry", expiryTime.toString());
      setupSessionTimer(expiryTime);
    }
  }, [user, setupSessionTimer]);

  return (
    <AuthContext.Provider value={{ user, isLoading, isSignedIn: user !== null, signup, login, logout, refreshSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
