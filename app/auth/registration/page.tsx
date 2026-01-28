"use client";
import React from "react";
import { FRONTEND_ROUTES } from "@/app/shared/constant";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { registerUser } from "@/app/services/auth.services";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      setLoading(true);

      const res = await registerUser(name, email, password);

      toast.success(res.data.message || "Account created successfully");

      router.push(FRONTEND_ROUTES.AUTH_LOGIN);
    } catch (error: any) {
      const message = error?.response?.data?.message || "Something went wrong";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100 px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Create your account
          </h1>
          <p className="text-sm text-slate-400">
            Start tracking weather insights tailored to you. this one
          </p>
        </div>

        <div className="rounded-2xl bg-slate-900/70 border border-slate-800/60 shadow-[0_18px_45px_rgba(15,23,42,0.8)] backdrop-blur p-6 sm:p-8 space-y-6">
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label
                htmlFor="name"
                className="block text-sm font-medium text-slate-200"
              >
                Full name
              </label>
              <input
                id="name"
                type="text"
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Alex Johnson"
                className="w-full rounded-xl border border-slate-700/70 bg-slate-900/60 px-3 py-2.5 text-sm shadow-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-500/40 placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-slate-200"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-700/70 bg-slate-900/60 px-3 py-2.5 text-sm shadow-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-500/40 placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-slate-200"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Create a strong password"
                className="w-full rounded-xl border border-slate-700/70 bg-slate-900/60 px-3 py-2.5 text-sm shadow-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-500/40 placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="confirm-password"
                className="block text-sm font-medium text-slate-200"
              >
                Confirm password
              </label>
              <input
                id="confirm-password"
                type="password"
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Repeat your password"
                className="w-full rounded-xl border border-slate-700/70 bg-slate-900/60 px-3 py-2.5 text-sm shadow-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-500/40 placeholder:text-slate-500"
              />
            </div>

            <button
              type="submit"
              className="mt-2 inline-flex w-full items-center justify-center rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-sky-500/40 transition hover:bg-sky-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-sky-500 focus-visible:ring-offset-slate-950"
            >
              {loading ? "submitting" : "Create account"}
            </button>
          </form>

          <p className="text-xs text-slate-500">
            By creating an account, you agree to our{" "}
            <button
              type="button"
              className="underline decoration-slate-600 underline-offset-2 hover:text-slate-300"
            >
              Terms
            </button>{" "}
            and{" "}
            <button
              type="button"
              className="underline decoration-slate-600 underline-offset-2 hover:text-slate-300"
            >
              Privacy Policy
            </button>
            .
          </p>

          <p className="text-center text-xs text-slate-500">
            Already have an account?{" "}
            <Link
              href={FRONTEND_ROUTES.AUTH_LOGIN}
              className="font-medium text-sky-400 hover:text-sky-300"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
