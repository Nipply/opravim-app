"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { supabase } from "../../lib/supabase";

const categories = [
  {
    value: "Košnja / vrtna opravila",
    label: "Košnja / vrtna opravila",
  },
  {
    value: "Selitve / fizična pomoč",
    label: "Selitve / fizična pomoč",
  },
  {
    value: "Montaža pohištva",
    label: "Montaža pohištva",
  },
  {
    value: "Odvoz kosovnih stvari",
    label: "Odvoz kosovnih stvari",
  },
  {
    value: "Čiščenje",
    label: "Čiščenje",
  },
  {
    value: "Ostalo",
    label: "Ostalo",
  },
];

export default function ProviderPage() {
  const router = useRouter();

  const [companyName, setCompanyName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [taxNumber, setTaxNumber] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [serviceArea, setServiceArea] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function toggleCategory(category: string) {
    if (selectedCategories.includes(category)) {
      setSelectedCategories(
        selectedCategories.filter((item) => item !== category),
      );
      return;
    }

    setSelectedCategories([...selectedCategories, category]);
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

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link href="/" className="text-sm font-semibold text-blue-600">
          ← Nazaj
        </Link>

        <div className="mt-6">
          <p className="text-sm font-semibold text-blue-600">
            Prijava izvajalca
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Postani izvajalec
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-600">
            Izpolni osnovne podatke. Prve izvajalce bomo ročno preverili in
            odobrili.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label
              htmlFor="companyName"
              className="block text-sm font-semibold text-slate-900"
            >
              Ime podjetja / izvajalca
            </label>
            <input
              id="companyName"
              name="companyName"
              type="text"
              value={companyName}
              onChange={(event) => setCompanyName(event.target.value)}
              placeholder="npr. VrtKO s.p."
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label
              htmlFor="businessType"
              className="block text-sm font-semibold text-slate-900"
            >
              Tip izvajalca
            </label>
            <select
              id="businessType"
              name="businessType"
              value={businessType}
              onChange={(event) => setBusinessType(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
              required
            >
              <option value="" disabled>
                Izberi tip
              </option>
              <option value="s.p.">s.p.</option>
              <option value="popoldanski s.p.">popoldanski s.p.</option>
              <option value="d.o.o.">d.o.o.</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="taxNumber"
              className="block text-sm font-semibold text-slate-900"
            >
              Davčna številka
            </label>
            <input
              id="taxNumber"
              name="taxNumber"
              type="text"
              value={taxNumber}
              onChange={(event) => setTaxNumber(event.target.value)}
              placeholder="npr. 12345678"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label
              htmlFor="registrationNumber"
              className="block text-sm font-semibold text-slate-900"
            >
              Matična številka
            </label>
            <input
              id="registrationNumber"
              name="registrationNumber"
              type="text"
              value={registrationNumber}
              onChange={(event) => setRegistrationNumber(event.target.value)}
              placeholder="npr. 8765432000"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <p className="block text-sm font-semibold text-slate-900">
              Kategorije dela
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Izberi vse kategorije, ki jih lahko opravljaš.
            </p>

            <div className="mt-3 space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
              {categories.map((category) => (
                <label
                  key={category.value}
                  className="flex items-center gap-3 text-sm font-medium text-slate-800"
                >
                  <input
                    type="checkbox"
                    name="categories"
                    value={category.value}
                    checked={selectedCategories.includes(category.value)}
                    onChange={() => toggleCategory(category.value)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  {category.label}
                </label>
              ))}
            </div>

            {selectedCategories.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">
                Izberi vsaj eno kategorijo.
              </p>
            ) : (
              <p className="mt-2 text-sm font-medium text-slate-600">
                Izbrane kategorije:{" "}
                <span className="font-bold text-slate-950">
                  {selectedCategories.join(", ")}
                </span>
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="serviceArea"
              className="block text-sm font-semibold text-slate-900"
            >
              Območje dela
            </label>
            <input
              id="serviceArea"
              name="serviceArea"
              type="text"
              value={serviceArea}
              onChange={(event) => setServiceArea(event.target.value)}
              placeholder="npr. Ljubljana + 20 km okolica"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-semibold text-slate-900"
            >
              Kratek opis storitev
            </label>
            <textarea
              id="description"
              name="description"
              rows={5}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Opiši, kaj delaš, koliko izkušenj imaš in zakaj naj te stranka izbere."
              className="mt-2 w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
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
  disabled={selectedCategories.length === 0 || isSubmitting}
  className="w-full rounded-2xl bg-blue-600 px-5 py-4 text-center text-base font-semibold text-white shadow-sm disabled:cursor-not-allowed disabled:bg-slate-300"
>
  {isSubmitting ? "Pošiljam..." : "Pošlji prijavo"}
</button>
        </form>
      </section>
    </main>
  );
}