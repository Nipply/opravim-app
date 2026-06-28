"use client";

import Link from "next/link";
import { useState } from "react";

export default function ReviewPage() {
  const [selectedRating, setSelectedRating] = useState(5);

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link href="/task-status" className="text-sm font-semibold text-blue-600">
          ← Nazaj na status
        </Link>

        <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl">
            ✓
          </div>

          <div className="mt-6 text-center">
            <p className="text-sm font-semibold text-green-600">
              Opravilo zaključeno
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              Oceni izvajalca
            </h1>

            <p className="mt-4 text-base leading-7 text-slate-600">
              Tvoja ocena pomaga drugim strankam izbrati zanesljive izvajalce.
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm text-slate-600">Izvajalec</p>
            <p className="mt-1 font-bold text-slate-950">VrtKO s.p.</p>

            <p className="mt-4 text-sm text-slate-600">Opravilo</p>
            <p className="mt-1 font-bold text-slate-950">Košnja trave</p>
          </div>

          <form className="mt-8 space-y-5">
            <div>
              <p className="block text-sm font-semibold text-slate-900">
                Ocena
              </p>

              <div className="mt-3 grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => setSelectedRating(rating)}
                    className={[
                      "rounded-2xl px-3 py-4 text-xl font-bold transition",
                      selectedRating === rating
                        ? "bg-blue-600 text-white"
                        : "border border-slate-200 bg-white text-slate-900",
                    ].join(" ")}
                  >
                    {rating}
                  </button>
                ))}
              </div>

              <p className="mt-3 text-sm font-medium text-slate-600">
                Izbrana ocena:{" "}
                <span className="font-bold text-slate-950">
                  {selectedRating}/5
                </span>
              </p>
            </div>

            <div>
              <label
                htmlFor="comment"
                className="block text-sm font-semibold text-slate-900"
              >
                Komentar
              </label>

              <textarea
                id="comment"
                name="comment"
                rows={5}
                placeholder="Kako je bilo opravljeno delo?"
                className="mt-2 w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
              />
            </div>

            <Link
              href="/"
              className="block w-full rounded-2xl bg-blue-600 px-5 py-4 text-center text-base font-semibold text-white shadow-sm"
            >
              Oddaj oceno
            </Link>
          </form>
        </div>
      </section>
    </main>
  );
}