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

const radiusOptions = ["5", "10", "20", "30", "50"];

const statusLabels: Record<string, string> = {
  pending: "V pregledu",
  approved: "Odobren",
  rejected: "Zavrnjen",
};

function parseServiceArea(serviceArea: string) {
  const match = serviceArea.match(/^(.+) \+ (\d+) km okolica$/);

  if (!match) {
    return {
      city: "Drugo",
      customCity: serviceArea,
      radiusKm: "30",
    };
  }

  const parsedCity = match[1];
  const parsedRadiusKm = match[2];

  if (cityOptions.includes(parsedCity)) {
    return {
      city: parsedCity,
      customCity: "",
      radiusKm: parsedRadiusKm,
    };
  }

  return {
    city: "Drugo",
    customCity: parsedCity,
    radiusKm: parsedRadiusKm,
  };
}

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
  const [serviceCity, setServiceCity] = useState("");
  const [customServiceCity, setCustomServiceCity] = useState("");
  const [serviceRadiusKm, setServiceRadiusKm] = useState("30");
  const [description, setDescription] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [isEditingPublicProfile, setIsEditingPublicProfile] = useState(false);
  const [editCategories, setEditCategories] = useState<string[]>([]);
  const [editServiceCity, setEditServiceCity] = useState("");
  const [editCustomServiceCity, setEditCustomServiceCity] = useState("");
  const [editServiceRadiusKm, setEditServiceRadiusKm] = useState("30");
  const [editDescription, setEditDescription] = useState("");
  const [isSavingPublicProfile, setIsSavingPublicProfile] = useState(false);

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

      const providerProfile = (data || null) as ProviderProfile | null;

      setExistingProfile(providerProfile);

      if (providerProfile) {
        const parsedServiceArea = parseServiceArea(
          providerProfile.service_area
        );

        setEditCategories(
          providerProfile.categories
            .split(",")
            .map((category) => category.trim())
            .filter(Boolean)
        );
        setEditServiceCity(parsedServiceArea.city);
        setEditCustomServiceCity(parsedServiceArea.customCity);
        setEditServiceRadiusKm(parsedServiceArea.radiusKm);
        setEditDescription(providerProfile.description);
      }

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

  function toggleEditCategory(category: string) {
    setEditCategories((currentCategories) => {
      if (currentCategories.includes(category)) {
        return currentCategories.filter((item) => item !== category);
      }

      return [...currentCategories, category];
    });
  }

  function cancelPublicProfileEdit() {
    if (!existingProfile) {
      return;
    }

    const parsedServiceArea = parseServiceArea(existingProfile.service_area);

    setEditCategories(
      existingProfile.categories
        .split(",")
        .map((category) => category.trim())
        .filter(Boolean)
    );
    setEditServiceCity(parsedServiceArea.city);
    setEditCustomServiceCity(parsedServiceArea.customCity);
    setEditServiceRadiusKm(parsedServiceArea.radiusKm);
    setEditDescription(existingProfile.description);
    setIsEditingPublicProfile(false);
    setErrorMessage("");
  }

  async function savePublicProfile() {
    if (!existingProfile) {
      return;
    }

    if (editCategories.length === 0) {
      setErrorMessage("Izberi vsaj eno kategorijo dela.");
      return;
    }

    setIsSavingPublicProfile(true);
    setErrorMessage("");

    const selectedEditServiceCity =
      editServiceCity === "Drugo"
        ? editCustomServiceCity.trim()
        : editServiceCity;

    if (!selectedEditServiceCity) {
      setErrorMessage("Izberi ali vpiši mesto, kjer opravljaš storitve.");
      setIsSavingPublicProfile(false);
      return;
    }

    const newCategories = editCategories.join(", ");
    const newServiceArea = `${selectedEditServiceCity} + ${editServiceRadiusKm} km okolica`;

    const { error } = await supabase.rpc("update_own_provider_public_profile", {
      new_categories: newCategories,
      new_service_area: newServiceArea,
      new_description: editDescription,
    });

    if (error) {
      setErrorMessage("Javnega profila ni bilo mogoče posodobiti.");
      setIsSavingPublicProfile(false);
      console.error(error);
      return;
    }

    setExistingProfile({
      ...existingProfile,
      categories: newCategories,
      service_area: newServiceArea,
      description: editDescription,
    });

    setIsEditingPublicProfile(false);
    setIsSavingPublicProfile(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (selectedCategories.length === 0) {
      setErrorMessage("Izberi vsaj eno kategorijo dela.");
      return;
    }

    const selectedServiceCity =
      serviceCity === "Drugo" ? customServiceCity.trim() : serviceCity;

    if (!selectedServiceCity) {
      setErrorMessage("Izberi ali vpiši mesto, kjer opravljaš storitve.");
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

    const serviceArea = `${selectedServiceCity} + ${serviceRadiusKm} km okolica`;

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
    const statusLabel =
      statusLabels[existingProfile.status] || existingProfile.status;

    return (
      <main className="min-h-screen bg-slate-50 px-6 py-8">
        <section className="mx-auto max-w-md">
          <Link href="/" className="text-sm font-semibold text-blue-600">
            ← Nazaj
          </Link>

          <div className="mt-6">
            <p className="text-sm font-semibold text-green-600">Izvajalec</p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              Moj izvajalski profil
            </h1>

            <p className="mt-3 text-base leading-7 text-slate-600">
              Tukaj vidiš stanje svojega izvajalskega profila in javne podatke,
              ki jih vidijo stranke.
            </p>
          </div>

          <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-500">
                  Podjetje
                </p>

                <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
                  {existingProfile.company_name}
                </h2>

                <p className="mt-2 text-base font-semibold text-slate-700">
                  {existingProfile.business_type}
                </p>
              </div>

              <span
                className={
                  existingProfile.status === "approved"
                    ? "rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700"
                    : existingProfile.status === "pending"
                      ? "rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-700"
                      : "rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700"
                }
              >
                {statusLabel}
              </span>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4">
              <div className="space-y-3 text-sm text-slate-700">
                <p>
                  <span className="font-semibold text-slate-950">
                    🏷️ Kategorije:
                  </span>{" "}
                  {existingProfile.categories}
                </p>

                <p>
                  <span className="font-semibold text-slate-950">
                    📍 Območje dela:
                  </span>{" "}
                  {existingProfile.service_area}
                </p>

                <p>
                  <span className="font-semibold text-slate-950">
                    🧾 Davčna:
                  </span>{" "}
                  {existingProfile.tax_number}
                </p>

                <p>
                  <span className="font-semibold text-slate-950">
                    🏢 Matična:
                  </span>{" "}
                  {existingProfile.registration_number}
                </p>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-6">
              <h3 className="font-semibold text-slate-950">Opis storitev</h3>

              <p className="mt-2 leading-7 text-slate-600">
                {existingProfile.description}
              </p>
            </div>
          </div>

          {existingProfile.status === "pending" ? (
            <div className="mt-6 rounded-3xl bg-yellow-50 p-5 shadow-sm">
              <p className="font-semibold text-yellow-800">
                Tvoja prijava je v pregledu.
              </p>

              <p className="mt-2 text-sm leading-6 text-yellow-700">
                Ko jo admin odobri, bo tvoj profil javen in lahko boš oddajal
                ponudbe.
              </p>
            </div>
          ) : null}

          {existingProfile.status === "approved" ? (
            <div className="mt-6 space-y-3">
              <div className="rounded-3xl bg-green-50 p-5 shadow-sm">
                <p className="font-semibold text-green-800">
                  Tvoj profil je odobren.
                </p>

                <p className="mt-2 text-sm leading-6 text-green-700">
                  Stranke lahko vidijo tvoj javni profil, ti pa lahko oddajaš
                  ponudbe na odprta opravila.
                </p>
              </div>

              <div className="rounded-3xl bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-blue-600">
                      Javni podatki
                    </p>

                    <h3 className="mt-1 text-xl font-bold text-slate-950">
                      Uredi javni profil
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      Urediš lahko kategorije, območje dela in opis storitev.
                      Podatki o podjetju ostanejo zaklenjeni.
                    </p>
                  </div>
                </div>

                {!isEditingPublicProfile ? (
                  <button
                    type="button"
                    onClick={() => setIsEditingPublicProfile(true)}
                    className="mt-5 w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 text-center text-sm font-semibold text-slate-900"
                  >
                    Uredi javni profil
                  </button>
                ) : (
                  <div className="mt-5 space-y-5">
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
                              checked={editCategories.includes(category)}
                              onChange={() => toggleEditCategory(category)}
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
                        Mesto, kjer opravljaš storitve
                      </label>

                      <select
                        value={editServiceCity}
                        onChange={(event) =>
                          setEditServiceCity(event.target.value)
                        }
                        className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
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

                    {editServiceCity === "Drugo" ? (
                      <div>
                        <label className="text-sm font-semibold text-slate-900">
                          Vpiši mesto
                        </label>

                        <input
                          value={editCustomServiceCity}
                          onChange={(event) =>
                            setEditCustomServiceCity(event.target.value)
                          }
                          required
                          placeholder="npr. Slovenska Bistrica"
                          className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
                        />
                      </div>
                    ) : null}

                    <div>
                      <label className="text-sm font-semibold text-slate-900">
                        Koliko km okolice pokrivaš?
                      </label>

                      <select
                        value={editServiceRadiusKm}
                        onChange={(event) =>
                          setEditServiceRadiusKm(event.target.value)
                        }
                        className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
                        required
                      >
                        {radiusOptions.map((radiusOption) => (
                          <option key={radiusOption} value={radiusOption}>
                            + {radiusOption} km okolica
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-slate-900">
                        Opis storitev
                      </label>

                      <textarea
                        value={editDescription}
                        onChange={(event) =>
                          setEditDescription(event.target.value)
                        }
                        required
                        rows={5}
                        placeholder="Na kratko opiši, kaj ponujaš in kakšne izkušnje imaš."
                        className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={cancelPublicProfileEdit}
                        disabled={isSavingPublicProfile}
                        className="rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100"
                      >
                        Prekliči
                      </button>

                      <button
                        type="button"
                        onClick={savePublicProfile}
                        disabled={
                          isSavingPublicProfile || editCategories.length === 0
                        }
                        className="rounded-2xl bg-blue-600 px-5 py-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
                      >
                        {isSavingPublicProfile ? "Shranjujem..." : "Shrani"}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <Link
                href={`/providers/${existingProfile.id}`}
                className="block rounded-2xl bg-blue-600 px-5 py-4 text-center font-semibold text-white"
              >
                Poglej javni profil
              </Link>

              <Link
                href="/provider/tasks"
                className="block rounded-2xl bg-green-600 px-5 py-4 text-center font-semibold text-white"
              >
                Moje delo
              </Link>

              <Link
                href="/tasks"
                className="block rounded-2xl border border-slate-200 bg-white px-5 py-4 text-center font-semibold text-slate-900"
              >
                Poglej odprta opravila
              </Link>
            </div>
          ) : null}

          {existingProfile.status === "rejected" ? (
            <div className="mt-6 rounded-3xl bg-red-50 p-5 shadow-sm">
              <p className="font-semibold text-red-800">
                Tvoja prijava je bila zavrnjena.
              </p>

              <p className="mt-2 text-sm leading-6 text-red-700">
                Kasneje lahko dodamo možnost popravka podatkov ali ponovne
                prijave.
              </p>
            </div>
          ) : null}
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
              Mesto, kjer opravljaš storitve
            </label>

            <select
              value={serviceCity}
              onChange={(event) => setServiceCity(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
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

          {serviceCity === "Drugo" ? (
            <div>
              <label className="text-sm font-semibold text-slate-900">
                Vpiši mesto
              </label>

              <input
                value={customServiceCity}
                onChange={(event) => setCustomServiceCity(event.target.value)}
                required
                placeholder="npr. Slovenska Bistrica"
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
              />
            </div>
          ) : null}

          <div>
            <label className="text-sm font-semibold text-slate-900">
              Koliko km okolice pokrivaš?
            </label>

            <select
              value={serviceRadiusKm}
              onChange={(event) => setServiceRadiusKm(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
              required
            >
              {radiusOptions.map((radiusOption) => (
                <option key={radiusOption} value={radiusOption}>
                  + {radiusOption} km okolica
                </option>
              ))}
            </select>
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