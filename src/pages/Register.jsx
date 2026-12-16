
import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Mountain,
  Eye,
  EyeOff,
  UserPlus,
  MailCheck,
  LoaderCircle,
} from "lucide-react";

import useAuth from "../hooks/useAuth";

function Register() {
  const { register } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] =
    useState(false);

  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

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

    if (!form.name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (form.password.length < 8) {
      setError(
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (
      form.password !== form.confirmPassword
    ) {
      setError("Passwords do not match.");
      return;
    }

    if (!accepted) {
      setError(
        "Please confirm your agreement."
      );
      return;
    }

    try {
      setLoading(true);

      await register({
        name: form.name,
        email: form.email,
        password: form.password,
      });

      setSuccess(true);

      setForm((previous) => ({
        ...previous,
        password: "",
        confirmPassword: "",
      }));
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

      <div className="w-full max-w-lg rounded-3xl bg-white p-7 shadow-xl sm:p-10">

        <Link
          to="/"
          className="mb-8 flex items-center justify-center gap-2 text-primary"
        >
          <Mountain size={32} />

          <span className="font-heading text-2xl font-bold">
            Isle & Mist
          </span>
        </Link>

        {success ? (
          <div className="py-8 text-center">

            <MailCheck
              size={64}
              className="mx-auto mb-5 text-primary"
            />

            <h1 className="font-heading text-3xl text-primary">
              Registration submitted
            </h1>

            <p className="mt-4 text-sm leading-relaxed text-muted">
              If email confirmation is required,
              check your inbox and confirm your
              email address before signing in.
            </p>

            <p className="mt-3 break-all font-medium text-primary">
              {form.email}
            </p>

            <Link
              to="/login"
              className="mt-8 block rounded-xl bg-primary px-5 py-3 text-white"
            >
              Continue to Login
            </Link>

          </div>
        ) : (
          <>

            <h1 className="text-center font-heading text-3xl text-primary">
              Create Your Account
            </h1>

            <p className="mb-8 mt-3 text-center text-sm text-muted">
              Begin your Sri Lankan adventure.
            </p>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              <label className="block">
                <span className="mb-2 block text-sm font-medium">
                  Full Name
                </span>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  autoComplete="name"
                  placeholder="Enter your full name"
                  maxLength={80}
                  required
                  className={inputClass}
                />
              </label>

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
                    autoComplete="new-password"
                    placeholder="Minimum 8 characters"
                    minLength={8}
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

              <label className="block">
                <span className="mb-2 block text-sm font-medium">
                  Confirm Password
                </span>

                <input
                  type="password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  placeholder="Confirm your password"
                  required
                  className={inputClass}
                />
              </label>

              <label className="flex items-start gap-3 text-sm text-muted">

                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(event) =>
                    setAccepted(event.target.checked)
                  }
                  required
                  className="mt-1 accent-primary"
                />

                I agree to create an Isle & Mist
                account using the information
                provided.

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
                  <UserPlus size={20} />
                )}

                {loading
                  ? "Creating Account..."
                  : "Create Account"}
              </button>

            </form>

            <p className="mt-7 text-center text-sm text-muted">

              Already have an account?{" "}

              <Link
                to="/login"
                className="font-semibold text-primary"
              >
                Sign In
              </Link>

            </p>

          </>
        )}

      </div>

    </main>
  );
}

export default Register;
