"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type ProviderProfile = {
  id: string;
  company_name: string;
  business_type: string;
  tax_number: string;
  registration_number: string;
  categories: string;
  service_area: string;
  description: string;
  status: string;
  created_at: string;
};

const categories = [
  "Košnja / vrtna opravila",
  "Selitve / fizična pomoč",
  "Montaža pohištva",
  "Odvoz kosovnih stvari",
  "Čiščenje",
  "Ostalo",
];

export default function ProviderPage() {
  const router = useRouter();

  const [existingProfile, setExistingProfile] =
    useState<ProviderProfile | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [companyName, setCompanyName] = useState("");
  const [businessType, setBusinessType] = useState("s.p.");
  const [taxNumber, setTaxNumber] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [serviceArea, setServiceArea] = useState("");
  const [description, setDescription] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadProviderProfile() {
      setIsLoading(true);
      setErrorMessage("");

      const { data: userData } = await supabase.auth.getUser();

      if (!userData.user) {
        setIsLoggedIn(false);
        setIsLoading(false);
        return;
      }

      setIsLoggedIn(true);

      const { data, error } = await supabase
        .from("provider_profiles")
        .select("*")
        .eq("user_id", userData.user.id)
        .maybeSingle();

      if (error) {
        setErrorMessage("Napaka pri preverjanju izvajalskega profila.");
        console.error(error);
        setIsLoading(false);
        return;
      }

      setExistingProfile((data || null) as ProviderProfile | null);
      setIsLoading(false);
    }

    loadProviderProfile();
  }, []);

  function toggleCategory(category: string) {
    setSelectedCategories((currentCategories) => {
      if (currentCategories.includes(category)) {
        return currentCategories.filter((item) => item !== category);
      }

      return [...currentCategories, category];
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (selectedCategories.length === 0) {
      setErrorMessage("Izberi vsaj eno kategorijo dela.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      setErrorMessage("Za prijavo izvajalca se moraš najprej prijaviti.");
      setIsSubmitting(false);
      return;
    }

    const { error } = await supabase.from("provider_profiles").insert({
      company_name: companyName,
      business_type: businessType,
      tax_number: taxNumber,
      registration_number: registrationNumber,
      categories: selectedCategories.join(", "),
      service_area: serviceArea,
      description,
      status: "pending",
      user_id: userData.user.id,
    });

    if (error) {
      setErrorMessage("Pri pošiljanju prijave je prišlo do napake.");
      setIsSubmitting(false);
      console.error(error);
      return;
    }

    const params = new URLSearchParams({
      companyName,
      businessType,
      taxNumber,
      registrationNumber,
      categories: selectedCategories.join(", "),
      serviceArea,
      description,
    });

    router.push(`/provider-success?${params.toString()}`);
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-8">
        <section className="mx-auto max-w-md">
          <Link href="/" className="text-sm font-semibold text-blue-600">
            ← Nazaj
          </Link>

          <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
            <p className="font-semibold text-slate-950">
              Preverjam izvajalski profil...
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
              Za prijavo izvajalca se moraš prijaviti.
            </h1>

            <p className="mt-3 text-base leading-7 text-slate-600">
              Izvajalski profil mora biti povezan s tvojim uporabniškim računom.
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

  if (existingProfile) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-8">
        <section className="mx-auto max-w-md">
          <Link href="/" className="text-sm font-semibold text-blue-600">
            ← Nazaj
          </Link>

          <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-green-600">
              Izvajalski profil
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              {existingProfile.company_name}
            </h1>

            <p className="mt-2 text-base font-semibold text-slate-700">
              {existingProfile.business_type}
            </p>

            <div className="mt-5 space-y-3 text-sm text-slate-600">
              <p>📌 Status: {existingProfile.status}</p>
              <p>🏷️ {existingProfile.categories}</p>
              <p>📍 {existingProfile.service_area}</p>
              <p>🧾 Davčna: {existingProfile.tax_number}</p>
              <p>🏢 Matična: {existingProfile.registration_number}</p>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4">
              <p className="text-sm leading-6 text-slate-700">
                {existingProfile.description}
              </p>
            </div>

            {existingProfile.status === "pending" ? (
              <div className="mt-6 rounded-2xl bg-yellow-50 p-4 text-sm font-medium text-yellow-700">
                Tvoja prijava je v pregledu. Ko jo admin odobri, boš lahko
                oddajal ponudbe.
              </div>
            ) : null}

            {existingProfile.status === "approved" ? (
              <div className="mt-6 space-y-3">
                <div className="rounded-2xl bg-green-50 p-4 text-sm font-medium text-green-700">
                  Tvoj profil je odobren. Lahko oddajaš ponudbe na odprta
                  opravila.
                </div>

                <Link
                  href="/tasks"
                  className="block rounded-2xl bg-green-600 px-5 py-4 text-center font-semibold text-white"
                >
                  Poglej odprta opravila
                </Link>

                <Link
                  href="/provider/tasks"
                  className="block rounded-2xl border border-slate-200 bg-white px-5 py-4 text-center font-semibold text-slate-900"
                >
                  Moje ponudbe
                </Link>
              </div>
            ) : null}

            {existingProfile.status === "rejected" ? (
              <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-700">
                Tvoja prijava je bila zavrnjena. Kasneje lahko dodamo možnost
                ponovne prijave ali popravka podatkov.
              </div>
            ) : null}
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
          <p className="text-sm font-semibold text-green-600">Izvajalec</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Postani izvajalec
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-600">
            Pošlji prijavo za izvajalski profil. Admin jo mora odobriti, preden
            lahko oddajaš ponudbe.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="text-sm font-semibold text-slate-900">
              Ime podjetja
            </label>

            <input
              value={companyName}
              onChange={(event) => setCompanyName(event.target.value)}
              required
              placeholder="npr. VrtKO s.p."
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900">
              Oblika podjetja
            </label>

            <select
              value={businessType}
              onChange={(event) => setBusinessType(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
            >
              <option value="s.p.">s.p.</option>
              <option value="popoldanski s.p.">popoldanski s.p.</option>
              <option value="d.o.o.">d.o.o.</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900">
              Davčna številka
            </label>

            <input
              value={taxNumber}
              onChange={(event) => setTaxNumber(event.target.value)}
              required
              placeholder="npr. SI12345678"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900">
              Matična številka
            </label>

            <input
              value={registrationNumber}
              onChange={(event) => setRegistrationNumber(event.target.value)}
              required
              placeholder="npr. 1234567000"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900">
              Kategorije dela
            </label>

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
            <label className="text-sm font-semibold text-slate-900">
              Območje dela
            </label>

            <input
              value={serviceArea}
              onChange={(event) => setServiceArea(event.target.value)}
              required
              placeholder="npr. Ljubljana z okolico"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900">
              Opis storitev
            </label>

            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              required
              rows={5}
              placeholder="Na kratko opiši, kaj ponujaš in kakšne izkušnje imaš."
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
            />
          </div>

          {errorMessage ? (
            <div className="rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-700">
              {errorMessage}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={selectedCategories.length === 0 || isSubmitting}
            className="w-full rounded-2xl bg-green-600 px-5 py-4 text-center text-base font-semibold text-white shadow-sm disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isSubmitting ? "Pošiljam..." : "Pošlji prijavo"}
          </button>
        </form>
      </section>
    </main>
  );
}