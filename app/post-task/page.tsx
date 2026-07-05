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
  const normalizedValue = value.replace(",", ".");

  const cleanedValue = normalizedValue
    .replace(/[^0-9.]/g, "")
    .replace(/(\..*)\./g, "$1");

  const [wholePart, decimalPart] = cleanedValue.split(".");

  if (decimalPart !== undefined) {
    setBudget(`${wholePart}.${decimalPart.slice(0, 2)}`);
    return;
  }

  setBudget(wholePart);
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
            Bolj jasen opis pomeni boljše ponudbe. Napiši, kaj potrebuješ, kje
            je delo in kaj je zate pomembno.
          </p>
        </div>

        <div className="mt-6 rounded-3xl bg-blue-50 p-5">
          <p className="text-sm font-semibold text-blue-800">
            Dober opis vključuje
          </p>

          <h2 className="mt-1 text-xl font-bold text-blue-950">
            Pomagaj izvajalcu oceniti delo.
          </h2>

          <div className="mt-3 space-y-2 text-sm leading-6 text-blue-700">
            <p>• kaj točno je treba narediti</p>
            <p>• približno velikost ali količino dela</p>
            <p>• dostop, posebnosti ali omejitve</p>
            <p>• ali imaš material oziroma opremo že pripravljeno</p>
          </div>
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
              placeholder="npr. Košnja trave za hišo"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
              required
            />

            <p className="mt-2 text-xs leading-5 text-slate-500">
              Naj bo kratek in konkreten, da izvajalci takoj razumejo opravilo.
            </p>
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-semibold text-slate-900"
            >
              Opis opravila
            </label>

            <textarea
              id="description"
              name="description"
              rows={6}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Primer: Potrebujem košnjo trave okoli hiše. Površina je približno 300 m². Dostop je enostaven, parkiranje je možno pred hišo. Kosilnice nimam, zato naj izvajalec prinese svojo opremo."
              className="mt-2 w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
              required
            />

            <div className="mt-3 rounded-2xl bg-white p-4 text-xs leading-5 text-slate-500 shadow-sm">
              <p className="font-semibold text-slate-700">
                Primer dobrega opisa:
              </p>

              <p className="mt-2">
                “Potrebujem montažo omare v spalnici. Omara je že dostavljena,
                navodila so priložena. Delo bi želel opraviti ta teden, orodja
                nimam.”
              </p>
            </div>
          </div>

          <div>
            <p className="block text-sm font-semibold text-slate-900">
              Kategorije
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              Izbereš lahko več kategorij, če opravilo spada v več področij.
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

            <p className="mt-2 text-xs leading-5 text-slate-500">
              Izvajalci bodo po mestu lažje našli opravila v svojem območju.
            </p>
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

            <p className="mt-2 text-xs leading-5 text-slate-500">
              Termin pomaga izvajalcem oceniti, ali se lahko odzovejo pravočasno.
            </p>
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
                inputMode="decimal"
                value={budget}
                onChange={(event) => handleBudgetChange(event.target.value)}
                placeholder="npr. 80 ali 80,50"
                className="w-full bg-transparent text-slate-900 outline-none"
                required
              />

              <span className="ml-3 text-sm font-semibold text-slate-500">
                €
              </span>
            </div>

            <p className="mt-2 text-xs leading-5 text-slate-500">
  Vpiši okvirni znesek. Uporabiš lahko tudi cente, npr. 80,50.
  Izvajalci lahko vseeno oddajo svojo ponudbo glede na obseg dela.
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
            {isSubmitting ? "Objavljam..." : "Objavi opravilo in začni zbirati ponudbe"}
          </button>
        </form>
      </section>
    </main>
  );
}