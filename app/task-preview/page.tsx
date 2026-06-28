"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function TaskPreviewContent() {
  const searchParams = useSearchParams();

  const title = searchParams.get("title") || "Košnja trave";
  const description =
    searchParams.get("description") ||
    "Potrebujem košnjo trave na dvorišču. Travnik je raven in dostopen. Lastno orodje je prednost.";
  const category = searchParams.get("category") || "Košnja / vrtna opravila";
  const location = searchParams.get("location") || "Ljubljana, Bežigrad";
  const budget = searchParams.get("budget") || "80–120 €";

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link href="/post-task" className="text-sm font-semibold text-blue-600">
          ← Nazaj na urejanje
        </Link>

        <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-green-600">Objavljeno</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            {title}
          </h1>

          <p className="mt-3 text-lg font-semibold text-slate-900">
            {budget}
          </p>

          <div className="mt-5 space-y-3 text-sm text-slate-600">
            <p>📍 {location}</p>
            <p>📅 Termin po dogovoru</p>
            <p>🏷️ {category}</p>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-6">
            <h2 className="font-semibold text-slate-950">Opis opravila</h2>
            <p className="mt-2 leading-7 text-slate-600">{description}</p>
          </div>

          <div className="mt-6 rounded-2xl bg-blue-50 p-4">
            <p className="text-sm font-semibold text-blue-700">
              Naslednji korak
            </p>
            <p className="mt-1 text-sm leading-6 text-blue-700">
              Izvajalci bodo tukaj kasneje lahko poslali ponudbe.
            </p>
          </div>

          <Link
            href="/offers"
            className="mt-6 block w-full rounded-2xl bg-blue-600 px-5 py-4 text-center text-base font-semibold text-white shadow-sm"
          >
            Poglej ponudbe
          </Link>
        </div>
      </section>
    </main>
  );
}

export default function TaskPreviewPage() {
  return (
    <Suspense fallback={<div className="p-6">Nalagam opravilo...</div>}>
      <TaskPreviewContent />
    </Suspense>
  );
}