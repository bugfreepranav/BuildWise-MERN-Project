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
  const { user, isBackendAvailable, login, register: registerUser } = useAuth();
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
    <div className="min-h-[80vh] bg-slate-100 px-4 py-16">
      <div className="mx-auto max-w-md rounded-3xl bg-white p-8 shadow-xl md:p-10">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-slate-900">
            {mode === "login" ? "Sign In to BuildWise" : "Create Account"}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Save construction projects, sync BOQ estimates across devices, and
            manage revisions.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`cursor-pointer rounded-lg py-2.5 text-sm font-semibold transition ${
              mode === "login"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode("register")}
            className={`cursor-pointer rounded-lg py-2.5 text-sm font-semibold transition ${
              mode === "register"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Create Account
          </button>
        </div>

        {!isBackendAvailable && (
          <div
            role="status"
            className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800"
          >
            Cloud API is currently offline. Start the Express + MongoDB server
            (or configure <code>VITE_API_URL</code>) to sign in.
          </div>
        )}

        {serverError && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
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
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                {...loginForm.register("email")}
                className="w-full rounded-xl border border-gray-300 p-3.5 focus:border-orange-500 focus:outline-none"
              />
              {loginForm.formState.errors.email && (
                <p role="alert" className="mt-1 text-xs text-red-600">
                  {loginForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                placeholder="••••••••"
                {...loginForm.register("password")}
                className="w-full rounded-xl border border-gray-300 p-3.5 focus:border-orange-500 focus:outline-none"
              />
              {loginForm.formState.errors.password && (
                <p role="alert" className="mt-1 text-xs text-red-600">
                  {loginForm.formState.errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loginForm.formState.isSubmitting}
              className="mt-2 w-full cursor-pointer rounded-xl bg-orange-500 py-3.5 font-semibold text-white transition hover:bg-orange-600 disabled:opacity-60"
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
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                placeholder="Pranav Ranjan"
                {...registerForm.register("name")}
                className="w-full rounded-xl border border-gray-300 p-3.5 focus:border-orange-500 focus:outline-none"
              />
              {registerForm.formState.errors.name && (
                <p role="alert" className="mt-1 text-xs text-red-600">
                  {registerForm.formState.errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                placeholder="you@example.com"
                {...registerForm.register("email")}
                className="w-full rounded-xl border border-gray-300 p-3.5 focus:border-orange-500 focus:outline-none"
              />
              {registerForm.formState.errors.email && (
                <p role="alert" className="mt-1 text-xs text-red-600">
                  {registerForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Password (min 8 chars)
              </label>
              <input
                id="reg-password"
                type="password"
                placeholder="Create a strong password"
                {...registerForm.register("password")}
                className="w-full rounded-xl border border-gray-300 p-3.5 focus:border-orange-500 focus:outline-none"
              />
              {registerForm.formState.errors.password && (
                <p role="alert" className="mt-1 text-xs text-red-600">
                  {registerForm.formState.errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={registerForm.formState.isSubmitting}
              className="mt-2 w-full cursor-pointer rounded-xl bg-orange-500 py-3.5 font-semibold text-white transition hover:bg-orange-600 disabled:opacity-60"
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
