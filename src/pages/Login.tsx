import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  loginSchema,
  registerSchema,
  type LoginInput,
  type RegisterInput,
} from "../../shared/schemas.js";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../services/api";

function Login() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    user,
    isBackendAvailable,
    recheckBackend,
    login,
    register: registerUser,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from =
    (location.state as { from?: string } | null)?.from ?? "/dashboard";

  useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user, from, navigate]);

  const loginForm = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const registerForm = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const handleLogin = async (data: LoginInput) => {
    setServerError(null);
    try {
      const signedIn = await login(data);
      toast.success(`Welcome back, ${signedIn.name}!`);
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : "Unable to sign in."
      );
    }
  };

  const handleRegister = async (data: RegisterInput) => {
    setServerError(null);
    try {
      const created = await registerUser(data);
      toast.success(`Account created! Welcome, ${created.name}.`);
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : "Unable to create account."
      );
    }
  };

  const switchMode = (next: "login" | "register") => {
    setMode(next);
    setServerError(null);
  };

  return (
    <div className="bw-grid-paper min-h-[82vh] bg-bw-canvas px-4 py-16">
      <div className="mx-auto max-w-md rounded-2xl border border-bw-border bg-bw-surface p-8 shadow-xs md:p-10">
        <div className="mb-7 text-center">
          <span className="font-mono text-xs uppercase tracking-widest text-bw-accent">
            BuildWise Account
          </span>
          <h1 className="mt-2 font-display text-3xl font-normal text-bw-ink">
            {mode === "login" ? "Sign In to BuildWise" : "Create Account"}
          </h1>
          <p className="mt-2 text-sm text-bw-muted">
            Save construction projects, sync BOQ estimates across devices, and
            manage revisions.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 rounded-lg border border-bw-border bg-bw-soft p-1">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`cursor-pointer rounded-md py-2 text-xs font-semibold transition ${
              mode === "login"
                ? "bg-bw-surface text-bw-ink shadow-2xs"
                : "text-bw-muted hover:text-bw-ink"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode("register")}
            className={`cursor-pointer rounded-md py-2 text-xs font-semibold transition ${
              mode === "register"
                ? "bg-bw-surface text-bw-ink shadow-2xs"
                : "text-bw-muted hover:text-bw-ink"
            }`}
          >
            Create Account
          </button>
        </div>

        {!isBackendAvailable && (
          <div
            role="status"
            className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e8a55a]/50 bg-bw-warn-soft p-3.5 text-xs text-bw-warn-ink"
          >
            <span>
              Cloud API is currently offline. Start the Express + MongoDB server
              (or configure <code className="font-mono">VITE_API_URL</code>) to
              sign in.
            </span>
            <button
              type="button"
              onClick={recheckBackend}
              className="cursor-pointer font-semibold underline underline-offset-2 hover:opacity-80"
            >
              Retry connection
            </button>
          </div>
        )}

        {serverError && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-[#c0392b]/30 bg-bw-danger-soft p-3.5 text-sm text-bw-danger"
          >
            {serverError}
          </div>
        )}

        {mode === "login" ? (
          <form
            onSubmit={loginForm.handleSubmit(handleLogin)}
            noValidate
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-bw-body"
              >
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                {...loginForm.register("email")}
                className="w-full rounded-lg border border-bw-input-border bg-bw-input p-3.5 text-sm text-bw-ink placeholder:text-bw-subtle focus:border-[#cc5b2b] focus:bg-bw-input-focus focus:outline-none"
              />
              {loginForm.formState.errors.email && (
                <p role="alert" className="mt-1 text-xs text-bw-danger">
                  {loginForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-bw-body"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                placeholder="••••••••"
                {...loginForm.register("password")}
                className="w-full rounded-lg border border-bw-input-border bg-bw-input p-3.5 text-sm text-bw-ink placeholder:text-bw-subtle focus:border-[#cc5b2b] focus:bg-bw-input-focus focus:outline-none"
              />
              {loginForm.formState.errors.password && (
                <p role="alert" className="mt-1 text-xs text-bw-danger">
                  {loginForm.formState.errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loginForm.formState.isSubmitting}
              className="mt-2 w-full cursor-pointer rounded-lg bg-[#cc5b2b] py-3.5 text-sm font-medium text-white transition hover:bg-[#b2491d] disabled:opacity-60"
            >
              {loginForm.formState.isSubmitting ? "Signing In..." : "Sign In"}
            </button>
          </form>
        ) : (
          <form
            onSubmit={registerForm.handleSubmit(handleRegister)}
            noValidate
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="reg-name"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-bw-body"
              >
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                placeholder="Pranav Ranjan"
                {...registerForm.register("name")}
                className="w-full rounded-lg border border-bw-input-border bg-bw-input p-3.5 text-sm text-bw-ink placeholder:text-bw-subtle focus:border-[#cc5b2b] focus:bg-bw-input-focus focus:outline-none"
              />
              {registerForm.formState.errors.name && (
                <p role="alert" className="mt-1 text-xs text-bw-danger">
                  {registerForm.formState.errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-bw-body"
              >
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                placeholder="you@example.com"
                {...registerForm.register("email")}
                className="w-full rounded-lg border border-bw-input-border bg-bw-input p-3.5 text-sm text-bw-ink placeholder:text-bw-subtle focus:border-[#cc5b2b] focus:bg-bw-input-focus focus:outline-none"
              />
              {registerForm.formState.errors.email && (
                <p role="alert" className="mt-1 text-xs text-bw-danger">
                  {registerForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-bw-body"
              >
                Password (min 8 chars)
              </label>
              <input
                id="reg-password"
                type="password"
                placeholder="Create a strong password"
                {...registerForm.register("password")}
                className="w-full rounded-lg border border-bw-input-border bg-bw-input p-3.5 text-sm text-bw-ink placeholder:text-bw-subtle focus:border-[#cc5b2b] focus:bg-bw-input-focus focus:outline-none"
              />
              {registerForm.formState.errors.password && (
                <p role="alert" className="mt-1 text-xs text-bw-danger">
                  {registerForm.formState.errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={registerForm.formState.isSubmitting}
              className="mt-2 w-full cursor-pointer rounded-lg bg-[#cc5b2b] py-3.5 text-sm font-medium text-white transition hover:bg-[#b2491d] disabled:opacity-60"
            >
              {registerForm.formState.isSubmitting
                ? "Creating Account..."
                : "Create Account"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default Login;
