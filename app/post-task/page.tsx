"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function PostTaskPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  useEffect(() => {
  async function loadUser() {
    const { data } = await supabase.auth.getUser();

    setIsLoggedIn(Boolean(data.user));
    setIsLoadingUser(false);
  }

  loadUser();
}, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  setIsSubmitting(true);
  setErrorMessage("");

  const { data: userData } = await supabase.auth.getUser();

if (!userData.user) {
  setErrorMessage("Za objavo opravila se moraš najprej prijaviti.");
  setIsSubmitting(false);
  return;
}

const { data, error } = await supabase
  .from("tasks")
  .insert({
    title,
    description,
    category,
    location,
    budget,
    status: "published",
    customer_id: userData.user.id,
  })
  .select("id")
  .single();

if (error || !data) {
  setErrorMessage("Pri objavi opravila je prišlo do napake.");
  setIsSubmitting(false);
  console.error(error);
  return;
}

router.push(`/tasks/${data.id}`);
}
if (isLoadingUser) {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link href="/" className="text-sm font-semibold text-blue-600">
          ← Nazaj
        </Link>

        <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
          <p className="font-semibold text-slate-950">
            Preverjam prijavo...
          </p>
        </div>
      </section>
    </main>
  );
}
if (!isLoggedIn) {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link href="/" className="text-sm font-semibold text-blue-600">
          ← Nazaj
        </Link>

        <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-red-600">
            Prijava je potrebna
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Za objavo opravila se moraš prijaviti.
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-600">
            Opravilo mora biti povezano s tvojim uporabniškim računom.
          </p>

          <Link
            href="/login"
            className="mt-5 block rounded-2xl bg-blue-600 px-5 py-4 text-center font-semibold text-white"
          >
            Prijava / registracija
          </Link>
        </div>
      </section>
    </main>
  );
}
  return (
    <main className="min-h-scraeen bg-slate-50 px-6 py-8">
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
  {isSubmitting ? "Objavljam..." : "Objavi opravilo"}
</button>
        </form>
      </section>
    </main>
  );
}