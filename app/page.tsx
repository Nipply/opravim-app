"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type UserRole = "customer" | "provider" | "admin";

type UserProfile = {
  id: string;
  full_name: string | null;
  role: UserRole;
};

export default function Home() {
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadUserAndProfile() {
      setIsLoading(true);
      setErrorMessage("");

      const { data: userData } = await supabase.auth.getUser();

      if (!userData.user) {
        setCurrentUserEmail(null);
        setProfile(null);
        setIsLoading(false);
        return;
      }

      setCurrentUserEmail(userData.user.email || null);

      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, role")
        .eq("id", userData.user.id)
        .single();

      if (profileError || !profileData) {
        setErrorMessage("Tvoj profil ni bil najden.");
        setIsLoading(false);
        return;
      }

      setProfile(profileData as UserProfile);
      setIsLoading(false);
    }

    loadUserAndProfile();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-blue-600">Opravim</p>

          <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950">
            Lokalna opravila, hitro in varno.
          </h1>

          <p className="mt-4 text-base leading-7 text-slate-600">
            Demo MVP za objavo opravil, ponudbe izvajalcev, admin preverjanje,
            plačilo in ocene.
          </p>
        </div>

        <Link
          href="/login"
          className="mt-4 block rounded-2xl bg-slate-900 px-5 py-4 text-center text-base font-semibold text-white shadow-sm"
        >
          {currentUserEmail ? "Moj račun / odjava" : "Prijava / registracija"}
        </Link>

        {isLoading ? (
          <div className="mt-4 rounded-2xl bg-white p-4 text-sm font-medium text-slate-700 shadow-sm">
            Nalagam uporabnika...
          </div>
        ) : null}

        {currentUserEmail ? (
          <div className="mt-4 rounded-2xl bg-green-50 p-4 text-sm font-medium text-green-700">
            <p>Prijavljen si kot: {currentUserEmail}</p>

            {profile ? (
              <p className="mt-1">
                Vloga:{" "}
                {profile.role === "customer"
                  ? "Stranka"
                  : profile.role === "provider"
                    ? "Izvajalec"
                    : "Admin"}
              </p>
            ) : null}
          </div>
        ) : null}

        {errorMessage ? (
          <div className="mt-4 rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-700">
            {errorMessage}
          </div>
        ) : null}

        {!currentUserEmail && !isLoading ? (
          <div className="mt-6 rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-blue-600">
              Začni tukaj
            </p>

            <h2 className="mt-1 text-xl font-bold text-slate-950">
              Prijavi se ali ustvari račun
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Po prijavi bo aplikacija samodejno pokazala pravi pogled glede na
              tvojo vlogo: stranka, izvajalec ali admin.
            </p>

            <Link
              href="/login"
              className="mt-5 block rounded-2xl bg-blue-600 px-5 py-4 text-center text-base font-semibold text-white shadow-sm"
            >
              Prijava / registracija
            </Link>
          </div>
        ) : null}

        {profile?.role === "customer" ? (
          <div className="mt-6 space-y-3">
            <div>
              <p className="text-sm font-semibold text-blue-600">Stranka</p>
              <h2 className="mt-1 text-xl font-bold text-slate-950">
                Kaj želiš narediti?
              </h2>
            </div>

            <Link
              href="/post-task"
              className="block rounded-2xl bg-blue-600 px-5 py-4 text-center text-base font-semibold text-white shadow-sm"
            >
              Objavi opravilo
            </Link>

            <Link
              href="/customer/tasks"
              className="block rounded-2xl border border-slate-200 bg-white px-5 py-4 text-center text-base font-semibold text-slate-900 shadow-sm"
            >
              Moja opravila
            </Link>

            <div className="rounded-2xl bg-slate-100 p-4 text-sm leading-6 text-slate-600">
              Stranka lahko objavi opravilo, pregleda ponudbe, izbere izvajalca,
              plača in odda oceno.
            </div>
          </div>
        ) : null}

        {profile?.role === "provider" ? (
          <div className="mt-6 space-y-3">
            <div>
              <p className="text-sm font-semibold text-green-600">Izvajalec</p>
              <h2 className="mt-1 text-xl font-bold text-slate-950">
                Kaj želiš narediti?
              </h2>
            </div>

            <Link
              href="/tasks"
              className="block rounded-2xl bg-green-600 px-5 py-4 text-center text-base font-semibold text-white shadow-sm"
            >
              Poglej odprta opravila
            </Link>

            <Link
              href="/provider/tasks"
              className="block rounded-2xl border border-slate-200 bg-white px-5 py-4 text-center text-base font-semibold text-slate-900 shadow-sm"
            >
              Moje ponudbe
            </Link>

            <Link
              href="/provider"
              className="block rounded-2xl border border-slate-200 bg-white px-5 py-4 text-center text-base font-semibold text-slate-900 shadow-sm"
            >
              Postani izvajalec
            </Link>

            <div className="rounded-2xl bg-slate-100 p-4 text-sm leading-6 text-slate-600">
              Izvajalec lahko vidi odprta opravila, odda ponudbo in spremlja
              svoje ponudbe.
            </div>
          </div>
        ) : null}

        {profile?.role === "admin" ? (
          <div className="mt-6 space-y-3">
            <div>
              <p className="text-sm font-semibold text-purple-600">Admin</p>
              <h2 className="mt-1 text-xl font-bold text-slate-950">
                Nadzor platforme
              </h2>
            </div>

            <Link
              href="/admin"
              className="block rounded-2xl bg-purple-600 px-5 py-4 text-center text-base font-semibold text-white shadow-sm"
            >
              Odpri admin dashboard
            </Link>

            <Link
              href="/tasks"
              className="block rounded-2xl border border-slate-200 bg-white px-5 py-4 text-center text-base font-semibold text-slate-900 shadow-sm"
            >
              Poglej odprta opravila
            </Link>

            <Link
              href="/providers"
              className="block rounded-2xl border border-slate-200 bg-white px-5 py-4 text-center text-base font-semibold text-slate-900 shadow-sm"
            >
              Poglej odobrene izvajalce
            </Link>

            <div className="rounded-2xl bg-slate-100 p-4 text-sm leading-6 text-slate-600">
              Admin lahko odobri izvajalce, spremlja opravila, ponudbe in
              stanje platforme.
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}