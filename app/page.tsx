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

function getRoleLabel(role: UserRole) {
  if (role === "customer") {
    return "Stranka";
  }

  if (role === "provider") {
    return "Izvajalec";
  }

  return "Admin";
}

function ActionLink({
  href,
  title,
  description,
  variant = "default",
}: {
  href: string;
  title: string;
  description: string;
  variant?: "default" | "blue" | "green" | "purple";
}) {
  const className =
    variant === "blue"
      ? "block rounded-3xl bg-blue-600 p-5 text-white shadow-sm"
      : variant === "green"
        ? "block rounded-3xl bg-green-600 p-5 text-white shadow-sm"
        : variant === "purple"
          ? "block rounded-3xl bg-purple-600 p-5 text-white shadow-sm"
          : "block rounded-3xl border border-slate-200 bg-white p-5 text-slate-950 shadow-sm";

  const descriptionClassName =
    variant === "default"
      ? "mt-2 text-sm leading-6 text-slate-600"
      : "mt-2 text-sm leading-6 text-white/85";

  return (
    <Link href={href} className={className}>
      <p className="font-bold">{title}</p>
      <p className={descriptionClassName}>{description}</p>
    </Link>
  );
}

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
            Objavi opravilo, prejmi ponudbe preverjenih izvajalcev, izberi
            najboljšega in po končanem delu oddaj oceno.
          </p>
        </div>

        {isLoading ? (
          <div className="mt-4 rounded-2xl bg-white p-4 text-sm font-medium text-slate-700 shadow-sm">
            Nalagam uporabnika...
          </div>
        ) : null}

        {currentUserEmail && profile ? (
          <div className="mt-4 rounded-2xl bg-green-50 p-4 text-sm font-medium text-green-700">
            <p>Prijavljen si kot: {currentUserEmail}</p>
            <p className="mt-1">Vloga: {getRoleLabel(profile.role)}</p>
          </div>
        ) : null}

        {errorMessage ? (
          <div className="mt-4 rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-700">
            {errorMessage}
          </div>
        ) : null}

        <Link
          href="/login"
          className="mt-4 block rounded-2xl bg-slate-900 px-5 py-4 text-center text-base font-semibold text-white shadow-sm"
        >
          {currentUserEmail ? "Moj račun / odjava" : "Prijava / registracija"}
        </Link>

        {!currentUserEmail && !isLoading ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold text-blue-600">
                Začni tukaj
              </p>

              <h2 className="mt-1 text-xl font-bold text-slate-950">
                Prijavi se ali ustvari račun
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                Po prijavi bo aplikacija pokazala pravi pogled glede na tvojo
                vlogo: stranka, izvajalec ali admin.
              </p>

              <Link
                href="/login"
                className="mt-5 block rounded-2xl bg-blue-600 px-5 py-4 text-center text-base font-semibold text-white shadow-sm"
              >
                Prijava / registracija
              </Link>
            </div>

            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold text-slate-500">
                Kako deluje?
              </p>

              <div className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
                <p>1. Stranka objavi opravilo.</p>
                <p>2. Preverjeni izvajalci oddajo ponudbe.</p>
                <p>3. Stranka izbere ponudbo in potrdi demo plačilo.</p>
                <p>4. Izvajalec opravi delo, stranka potrdi in odda oceno.</p>
              </div>
            </div>
          </div>
        ) : null}

        {profile?.role === "customer" ? (
          <div className="mt-6 space-y-4">
            <div>
              <p className="text-sm font-semibold text-blue-600">Stranka</p>
              <h2 className="mt-1 text-xl font-bold text-slate-950">
                Kaj želiš narediti?
              </h2>
            </div>

            <ActionLink
              href="/post-task"
              title="Objavi opravilo"
              description="Opiši, kaj potrebuješ, določi lokacijo, budget in termin."
              variant="blue"
            />

            <ActionLink
              href="/customer/tasks"
              title="Moja opravila"
              description="Spremljaj ponudbe, plačila, izvedbo in ocene."
            />

            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <p className="font-bold text-slate-950">Kaj se zgodi potem?</p>

              <div className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
                <p>1. Izvajalci oddajo ponudbe.</p>
                <p>2. Izbereš ponudbo, ki ti najbolj ustreza.</p>
                <p>3. Po izvedbi potrdiš delo in oddaš oceno.</p>
              </div>
            </div>
          </div>
        ) : null}

        {profile?.role === "provider" ? (
          <div className="mt-6 space-y-4">
            <div>
              <p className="text-sm font-semibold text-green-600">Izvajalec</p>
              <h2 className="mt-1 text-xl font-bold text-slate-950">
                Tvoj izvajalski pogled
              </h2>
            </div>

            <ActionLink
              href="/tasks"
              title="Poglej odprta opravila"
              description="Filtriraj po mestu in kategoriji ter oddaj ponudbo."
              variant="green"
            />

            <ActionLink
              href="/provider/tasks"
              title="Moje delo"
              description="Spremljaj oddane ponudbe, izbrana dela in statuse."
            />

            <ActionLink
              href="/provider"
              title="Moj izvajalski profil"
              description="Uredi javne podatke, kategorije in območje dela."
            />

            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <p className="font-bold text-slate-950">Kako do dela?</p>

              <div className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
                <p>1. Poglej odprta opravila.</p>
                <p>2. Oddaj jasno ponudbo s ceno in sporočilom.</p>
                <p>3. Če te stranka izbere, spremljaj delo v “Moje delo”.</p>
              </div>
            </div>
          </div>
        ) : null}

        {profile?.role === "admin" ? (
          <div className="mt-6 space-y-4">
            <div>
              <p className="text-sm font-semibold text-purple-600">Admin</p>
              <h2 className="mt-1 text-xl font-bold text-slate-950">
                Nadzor platforme
              </h2>
            </div>

            <ActionLink
              href="/admin"
              title="Admin dashboard"
              description="Preglej izvajalce, opravila, ponudbe in statuse."
              variant="purple"
            />

            <ActionLink
              href="/tasks"
              title="Odprta opravila"
              description="Poglej trenutno odprta opravila na platformi."
            />

            <ActionLink
              href="/providers"
              title="Odobreni izvajalci"
              description="Preglej javne profile izvajalcev in ocene."
            />

            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <p className="font-bold text-slate-950">Admin naloge</p>

              <div className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
                <p>1. Preveri čakajoče izvajalce.</p>
                <p>2. Spremljaj opravila in ponudbe.</p>
                <p>3. Preveri, da je platformni flow zdrav.</p>
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}