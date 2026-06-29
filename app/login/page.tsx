"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type AuthMode = "login" | "register";
type UserRole = "customer" | "provider" | "admin";

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<UserRole>("customer");
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadUser() {
      const { data } = await supabase.auth.getUser();
      setCurrentUserEmail(data.user?.email || null);
    }

    loadUser();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSubmitting(true);
    setMessage("");
    setErrorMessage("");

    if (mode === "register") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role,
          },
        },
      });

      if (error) {
        setErrorMessage(error.message);
        setIsSubmitting(false);
        return;
      }

      if (data.user) {
        const { error: profileError } = await supabase.from("profiles").insert({
          id: data.user.id,
          full_name: fullName,
          role,
        });

        if (profileError) {
          setErrorMessage(
            "Uporabnik je bil ustvarjen, profil pa se ni shranil."
          );
          console.error(profileError);
          setIsSubmitting(false);
          return;
        }
      }

      setMessage("Registracija je uspela. Zdaj se lahko prijaviš.");
      setMode("login");
      setPassword("");
      setIsSubmitting(false);
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setErrorMessage(error.message);
      setIsSubmitting(false);
      return;
    }

    setCurrentUserEmail(data.user.email || null);
    router.push("/");
    router.refresh();
  }

  async function handleLogout() {
    setIsSubmitting(true);
    setMessage("");
    setErrorMessage("");

    const { error } = await supabase.auth.signOut();

    if (error) {
      setErrorMessage(error.message);
      setIsSubmitting(false);
      return;
    }

    setCurrentUserEmail(null);
    setIsSubmitting(false);
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link href="/" className="text-sm font-semibold text-blue-600">
          ← Nazaj
        </Link>

        <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-blue-600">Račun</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            {mode === "login" ? "Prijava" : "Registracija"}
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-600">
            Prvi demo login sistem z emailom in geslom.
          </p>

          {currentUserEmail ? (
            <div className="mt-6 rounded-2xl bg-green-50 p-4">
              <p className="text-sm font-semibold text-green-700">
                Trenutno si prijavljen kot:
              </p>

              <p className="mt-1 break-all text-sm text-green-700">
                {currentUserEmail}
              </p>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleLogout}
                className="mt-4 w-full rounded-2xl bg-slate-900 px-5 py-4 text-base font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {isSubmitting ? "Odjavljam..." : "Odjava"}
              </button>
            </div>
          ) : null}
        </div>

          {!currentUserEmail ? (
  <>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`rounded-2xl px-5 py-4 text-sm font-semibold ${
              mode === "login"
                ? "bg-blue-600 text-white"
                : "bg-white text-slate-900"
            }`}
          >
            Prijava
          </button>

          <button
            type="button"
            onClick={() => setMode("register")}
            className={`rounded-2xl px-5 py-4 text-sm font-semibold ${
              mode === "register"
                ? "bg-blue-600 text-white"
                : "bg-white text-slate-900"
            }`}
          >
            Registracija
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {mode === "register" ? (
            <>
              <div>
                <label className="text-sm font-semibold text-slate-900">
                  Ime in priimek
                </label>

                <input
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  required
                  placeholder="npr. Janez Novak"
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-900">
                  Vloga
                </label>

                <select
                  value={role}
                  onChange={(event) => setRole(event.target.value as UserRole)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
                >
                  <option value="customer">Stranka</option>
                  <option value="provider">Izvajalec</option>
                </select>
              </div>
            </>
          ) : null}

          <div>
            <label className="text-sm font-semibold text-slate-900">
              Email
            </label>

            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              placeholder="name@email.com"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900">
              Geslo
            </label>

            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={6}
              placeholder="vsaj 6 znakov"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
            />
          </div>

          {message ? (
            <div className="rounded-2xl bg-green-50 p-4 text-sm font-medium text-green-700">
              {message}
            </div>
          ) : null}

          {errorMessage ? (
            <div className="rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-700">
              {errorMessage}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-2xl bg-blue-600 px-5 py-4 text-base font-semibold text-white shadow-sm disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isSubmitting
              ? "Shranjujem..."
              : mode === "login"
                ? "Prijavi se"
                : "Ustvari račun"}
          </button>
        </form>
          </>
) : null}
      </section>
    </main>
  );
}