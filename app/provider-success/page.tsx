"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function ProviderSuccessContent() {
  const searchParams = useSearchParams();

  const companyName = searchParams.get("companyName") || "Tvoj profil";
  const businessType = searchParams.get("businessType") || "Izvajalec";
  const taxNumber = searchParams.get("taxNumber") || "Ni vpisano";
  const registrationNumber =
    searchParams.get("registrationNumber") || "Ni vpisano";
  const categories = searchParams.get("categories") || "Ni izbrano";
  const serviceArea = searchParams.get("serviceArea") || "Ni vpisano";
  const description = searchParams.get("description") || "Ni opisa";

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <section className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center">
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl">
              ✓
            </div>

            <p className="mt-6 text-sm font-semibold text-green-600">
              Prijava poslana
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              Tvoja prijava je v pregledu.
            </h1>

            <p className="mt-4 text-base leading-7 text-slate-600">
              Pregledali bomo tvoje podatke in te obvestili, ko bo profil
              odobren.
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm text-slate-600">Podjetje / izvajalec</p>
            <p className="mt-1 font-bold text-slate-950">{companyName}</p>

            <p className="mt-4 text-sm text-slate-600">Tip</p>
            <p className="mt-1 font-bold text-slate-950">{businessType}</p>

            <p className="mt-4 text-sm text-slate-600">Davčna številka</p>
            <p className="mt-1 font-bold text-slate-950">{taxNumber}</p>

            <p className="mt-4 text-sm text-slate-600">Matična številka</p>
            <p className="mt-1 font-bold text-slate-950">
              {registrationNumber}
            </p>

            <p className="mt-4 text-sm text-slate-600">Kategorije</p>
            <p className="mt-1 font-bold text-slate-950">{categories}</p>

            <p className="mt-4 text-sm text-slate-600">Območje dela</p>
            <p className="mt-1 font-bold text-slate-950">{serviceArea}</p>

            <p className="mt-4 text-sm text-slate-600">Opis</p>
            <p className="mt-1 leading-6 text-slate-700">{description}</p>
          </div>

          <Link
            href="/"
            className="mt-6 block w-full rounded-2xl bg-blue-600 px-5 py-4 text-center text-base font-semibold text-white shadow-sm"
          >
            Nazaj na začetek
          </Link>
        </div>
      </section>
    </main>
  );
}

export default function ProviderSuccessPage() {
  return (
    <Suspense fallback={<div className="p-6">Nalagam prijavo...</div>}>
      <ProviderSuccessContent />
    </Suspense>
  );
}

