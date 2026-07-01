"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

const categories = [
  "Košnja / vrtna opravila",
  "Selitve / fizična pomoč",
  "Montaža pohištva",
  "Odvoz kosovnih stvari",
  "Čiščenje",
  "Ostalo",
];

const cityOptions = [
  "Ljubljana",
  "Maribor",
  "Celje",
  "Kranj",
  "Koper",
  "Novo mesto",
  "Velenje",
  "Nova Gorica",
  "Murska Sobota",
  "Ptuj",
  "Drugo",
];

const preferredTimeOptions = [
  "Čim prej",
  "Ta teden",
  "Naslednji teden",
  "V roku 14 dni",
  "Po dogovoru",
];

export default function PostTaskPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [city, setCity] = useState("");
  const [customCity, setCustomCity] = useState("");
  const [budget, setBudget] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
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

  function toggleCategory(category: string) {
    setSelectedCategories((currentCategories) => {
      if (currentCategories.includes(category)) {
        return currentCategories.filter((item) => item !== category);
      }

      return [...currentCategories, category];
    });
  }

  function handleBudgetChange(value: string) {
    const onlyNumbers = value.replace(/\D/g, "");
    setBudget(onlyNumbers);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSubmitting(true);
    setErrorMessage("");

    if (selectedCategories.length === 0) {
      setErrorMessage("Izberi vsaj eno kategorijo.");
      setIsSubmitting(false);
      return;
    }

    if (!budget) {
      setErrorMessage("Vnesi okvirni budget kot številko.");
      setIsSubmitting(false);
      return;
    }

    const selectedCity = city === "Drugo" ? customCity.trim() : city;

    if (!selectedCity) {
      setErrorMessage("Izberi ali vpiši mesto.");
      setIsSubmitting(false);
      return;
    }

    if (!preferredTime) {
      setErrorMessage("Izberi željen termin izvedbe.");
      setIsSubmitting(false);
      return;
    }

    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      setErrorMessage("Za objavo opravila se moraš najprej prijaviti.");
      setIsSubmitting(false);
      return;
    }

    const location = selectedCity;

    const { data, error } = await supabase
      .from("tasks")
      .insert({
        title,
        description,
        category: selectedCategories.join(", "),
        location,
        budget,
        preferred_time: preferredTime,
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

    router.push("/customer/tasks");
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
            <p className="block text-sm font-semibold text-slate-900">
              Kategorije
            </p>

            <div className="mt-3 space-y-3">
              {categories.map((category) => (
                <label
                  key={category}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4"
                >
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category)}
                    onChange={() => toggleCategory(category)}
                    className="h-4 w-4"
                  />

                  <span className="text-sm font-medium text-slate-900">
                    {category}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="city"
              className="block text-sm font-semibold text-slate-900"
            >
              Mesto
            </label>

            <select
              id="city"
              name="city"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
              required
            >
              <option value="" disabled>
                Izberi mesto
              </option>

              {cityOptions.map((cityOption) => (
                <option key={cityOption} value={cityOption}>
                  {cityOption}
                </option>
              ))}
            </select>
          </div>

          {city === "Drugo" ? (
            <div>
              <label
                htmlFor="customCity"
                className="block text-sm font-semibold text-slate-900"
              >
                Vpiši mesto
              </label>

              <input
                id="customCity"
                name="customCity"
                type="text"
                value={customCity}
                onChange={(event) => setCustomCity(event.target.value)}
                placeholder="npr. Slovenska Bistrica"
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
                required
              />
            </div>
          ) : null}

          <div>
            <label
              htmlFor="preferredTime"
              className="block text-sm font-semibold text-slate-900"
            >
              Željen termin izvedbe
            </label>

            <select
              id="preferredTime"
              name="preferredTime"
              value={preferredTime}
              onChange={(event) => setPreferredTime(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
              required
            >
              <option value="" disabled>
                Izberi termin
              </option>

              {preferredTimeOptions.map((timeOption) => (
                <option key={timeOption} value={timeOption}>
                  {timeOption}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="budget"
              className="block text-sm font-semibold text-slate-900"
            >
              Okvirni budget
            </label>

            <div className="mt-2 flex items-center rounded-2xl border border-slate-200 bg-white px-4 py-3 focus-within:border-blue-500">
              <input
                id="budget"
                name="budget"
                type="text"
                inputMode="numeric"
                value={budget}
                onChange={(event) => handleBudgetChange(event.target.value)}
                placeholder="npr. 80"
                className="w-full bg-transparent text-slate-900 outline-none"
                required
              />

              <span className="ml-3 text-sm font-semibold text-slate-500">
                €
              </span>
            </div>

            <p className="mt-2 text-xs text-slate-500">
              Vpiši samo številko. Znak € app doda sam.
            </p>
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