
import { useState } from "react";

import {
  Link,
  useLocation,
} from "react-router-dom";

import {
  Mountain,
  Eye,
  EyeOff,
  LogIn,
  LoaderCircle,
} from "lucide-react";

import useAuth from "../hooks/useAuth";

function Login() {
  const { login, authError } = useAuth();

  const location = useLocation();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    try {
      setLoading(true);

      await login(form);

      // GuestRoute redirects after the
      // authentication context is updated.

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10";

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-4 py-12">

      <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-xl sm:p-10">

        <Link
          to="/"
          className="mb-8 flex items-center justify-center gap-2 text-primary"
        >
          <Mountain size={32} />

          <span className="font-heading text-2xl font-bold">
            Isle & Mist
          </span>
        </Link>

        <h1 className="text-center font-heading text-3xl text-primary">
          Welcome Back
        </h1>

        <p className="mb-8 mt-3 text-center text-sm text-muted">
          Continue your Sri Lankan adventure.
        </p>

        {(error || authError) && (
          <div
            role="alert"
            className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700"
          >
            {error || authError}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          <label className="block">

            <span className="mb-2 block text-sm font-medium">
              Email Address
            </span>

            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              placeholder="Enter your email"
              required
              className={inputClass}
            />

          </label>

          <label className="block">

            <span className="mb-2 block text-sm font-medium">
              Password
            </span>

            <div className="relative">

              <input
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                name="password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                placeholder="Enter your password"
                required
                className={`${inputClass} pr-12`}
              />

              <button
                type="button"
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                className="absolute right-4 top-3 text-muted"
              >
                {showPassword
                  ? <EyeOff size={20} />
                  : <Eye size={20} />}
              </button>

            </div>

          </label>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-4 font-medium text-white transition hover:bg-secondary disabled:opacity-60"
          >
            {loading ? (
              <LoaderCircle
                size={20}
                className="animate-spin"
              />
            ) : (
              <LogIn size={20} />
            )}

            {loading
              ? "Signing In..."
              : "Sign In"}
          </button>

        </form>

        <p className="mt-7 text-center text-sm text-muted">

          Don't have an account?{" "}

          <Link
            to="/register"
            state={location.state}
            className="font-semibold text-primary"
          >
            Create Account
          </Link>

        </p>

        <Link
          to="/"
          className="mt-5 block text-center text-sm text-muted hover:text-primary"
        >
          Back to Home
        </Link>

      </div>

    </main>
  );
}

export default Login;
