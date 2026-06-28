"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function PostTaskPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const params = new URLSearchParams({
      title,
      description,
      category,
      location,
      budget,
    });

    router.push(`/task-preview?${params.toString()}`);
  }

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link href="/" className="text-sm font-semibold text-blue-600">
          ← Nazaj
        </Link>

        <div className="mt-6">
          <p className="text-sm font-semibold text-blue-600">Korak 1</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Objavi opravilo
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-600">
            Opiši, kaj potrebuješ, in izvajalci ti bodo lahko poslali ponudbe.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-semibold text-slate-900"
            >
              Naslov opravila
            </label>
            <input
              id="title"
              name="title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="npr. Košnja trave"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-semibold text-slate-900"
            >
              Opis
            </label>
            <textarea
              id="description"
              name="description"
              rows={5}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Opiši opravilo, velikost, dostop, posebnosti ..."
              className="mt-2 w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label
              htmlFor="category"
              className="block text-sm font-semibold text-slate-900"
            >
              Kategorija
            </label>
            <select
              id="category"
              name="category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
              required
            >
              <option value="" disabled>
                Izberi kategorijo
              </option>
              <option value="Košnja / vrtna opravila">
                Košnja / vrtna opravila
              </option>
              <option value="Selitve / fizična pomoč">
                Selitve / fizična pomoč
              </option>
              <option value="Montaža pohištva">Montaža pohištva</option>
              <option value="Odvoz kosovnih stvari">
                Odvoz kosovnih stvari
              </option>
              <option value="Čiščenje">Čiščenje</option>
              <option value="Ostalo">Ostalo</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="location"
              className="block text-sm font-semibold text-slate-900"
            >
              Lokacija
            </label>
            <input
              id="location"
              name="location"
              type="text"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="npr. Ljubljana, Bežigrad"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label
              htmlFor="budget"
              className="block text-sm font-semibold text-slate-900"
            >
              Okvirni budget
            </label>
            <input
              id="budget"
              name="budget"
              type="text"
              value={budget}
              onChange={(event) => setBudget(event.target.value)}
              placeholder="npr. 80–120 €"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-2xl bg-blue-600 px-5 py-4 text-base font-semibold text-white shadow-sm"
          >
            Objavi opravilo
          </button>
        </form>
      </section>
    </main>
  );
}