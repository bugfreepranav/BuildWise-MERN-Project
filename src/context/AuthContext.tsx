/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  type ReactNode,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { LoginInput, RegisterInput } from "../../shared/schemas.js";
import { ApiError } from "../services/api";
import { authApi, type AuthUser } from "../services/buildwiseApi";

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isBackendAvailable: boolean;
  recheckBackend: () => void;
  login: (input: LoginInput) => Promise<AuthUser>;
  register: (input: RegisterInput) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      try {
        const res = await authApi.me();
        return res.user;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          return null;
        }
        throw err;
      }
    },
    retry: false,
    staleTime: 60_000,
  });

  const isBackendAvailable = !(
    error instanceof ApiError && error.isUnavailable
  );

  const recheckBackend = () => {
    void refetch();
  };

  const login = async (input: LoginInput): Promise<AuthUser> => {
    const res = await authApi.login(input);
    queryClient.setQueryData(["auth", "me"], res.user);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["projects"] }),
      queryClient.invalidateQueries({ queryKey: ["estimates"] }),
    ]);
    return res.user;
  };

  const register = async (input: RegisterInput): Promise<AuthUser> => {
    const res = await authApi.register(input);
    queryClient.setQueryData(["auth", "me"], res.user);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["projects"] }),
      queryClient.invalidateQueries({ queryKey: ["estimates"] }),
    ]);
    return res.user;
  };

  const logout = async (): Promise<void> => {
    try {
      await authApi.logout();
    } finally {
      queryClient.setQueryData(["auth", "me"], null);
      queryClient.removeQueries({ queryKey: ["projects"] });
      queryClient.removeQueries({ queryKey: ["estimates"] });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user: data ?? null,
        isLoading,
        isBackendAvailable,
        recheckBackend,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
