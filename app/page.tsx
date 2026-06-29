"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type UserRole = "customer" | "provider" | "admin";

export default function Home() {
  const [selectedRole, setSelectedRole] = useState<UserRole>("customer");

  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);

useEffect(() => {
  async function loadUser() {
    const { data } = await supabase.auth.getUser();
    setCurrentUserEmail(data.user?.email || null);
  }

  loadUser();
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

{currentUserEmail ? (
  <div className="mt-3 rounded-2xl bg-green-50 p-4 text-sm font-medium text-green-700">
    Prijavljen si kot: {currentUserEmail}
  </div>
) : null}
        <div className="mt-6 rounded-3xl bg-white p-5 shadow-sm">
          <label className="text-sm font-semibold text-slate-900">
            Izberi pogled
          </label>

          <select
            value={selectedRole}
            onChange={(event) => setSelectedRole(event.target.value as UserRole)}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
          >
            <option value="customer">Stranka</option>
            <option value="provider">Izvajalec</option>
            <option value="admin">Admin</option>
          </select>

          <p className="mt-3 text-sm leading-6 text-slate-600">
            To je samo demo preklop. Kasneje bo to urejeno z loginom in vlogami.
          </p>
        </div>

        {selectedRole === "customer" ? (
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
              Kasneje: moja opravila, prejete ponudbe, plačila in ocene.
            </div>
          </div>
        ) : null}

        {selectedRole === "provider" ? (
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
              Kasneje: moja oddana dela, moje ponudbe in moj profil.
            </div>
          </div>
        ) : null}

        {selectedRole === "admin" ? (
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
              Kasneje: spori, prijave uporabnikov, plačila in preverjanje
              dokumentov.
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}