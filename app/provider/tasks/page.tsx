"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

type Offer = {
  id: string;
  task_id: string;
  provider_id: string;
  price: string;
  message: string;
  status: string;
  created_at: string;
  tasks:
    | {
        id: string;
        title: string;
        location: string;
        budget: string;
        status: string;
      }
    | {
        id: string;
        title: string;
        location: string;
        budget: string;
        status: string;
      }[]
    | null;
};

type ProviderProfile = {
  id: string;
  company_name: string;
  status: string;
};

function getOfferTask(offer: Offer) {
  if (Array.isArray(offer.tasks)) {
    return offer.tasks[0] || null;
  }

  return offer.tasks;
}

const offerStatusLabels: Record<string, string> = {
  pending: "Čaka",
  accepted: "Sprejeta",
  rejected: "Zavrnjena",
};

export default function ProviderTasksPage() {
  const [provider, setProvider] = useState<ProviderProfile | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadProviderOffers() {
      setIsLoading(true);
      setErrorMessage("");

      const { data: userData } = await supabase.auth.getUser();

      if (!userData.user) {
        setIsLoggedIn(false);
        setIsLoading(false);
        return;
      }

      setIsLoggedIn(true);

      const { data: providerData, error: providerError } = await supabase
        .from("provider_profiles")
        .select("id, company_name, status")
        .eq("user_id", userData.user.id)
        .eq("status", "approved")
        .single();

      if (providerError || !providerData) {
        setErrorMessage(
          "Za ogled svojih ponudb potrebuješ odobren izvajalski profil."
        );
        setIsLoading(false);
        return;
      }

      setProvider(providerData as ProviderProfile);

      const { data: offersData, error: offersError } = await supabase
        .from("offers")
        .select(
          `
          id,
          task_id,
          provider_id,
          price,
          message,
          status,
          created_at,
          tasks (
            id,
            title,
            location,
            budget,
            status
          )
        `
        )
        .eq("provider_id", providerData.id)
        .order("created_at", { ascending: false });

      if (offersError) {
        setErrorMessage("Napaka pri nalaganju tvojih ponudb.");
        console.error(offersError);
        setIsLoading(false);
        return;
      }

      setOffers((offersData || []) as unknown as Offer[]);
      setIsLoading(false);
    }

    loadProviderOffers();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link href="/" className="text-sm font-semibold text-blue-600">
          ← Nazaj
        </Link>

        <div className="mt-6">
          <p className="text-sm font-semibold text-green-600">Izvajalec</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Moje ponudbe
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-600">
            Tukaj vidiš ponudbe, ki si jih oddal s svojim odobrenim izvajalskim
            profilom.
          </p>
        </div>

        {!isLoggedIn && !isLoading ? (
          <div className="mt-6 rounded-3xl bg-white p-5 shadow-sm">
            <p className="font-semibold text-slate-950">
              Za ogled svojih ponudb se moraš prijaviti.
            </p>

            <Link
              href="/login"
              className="mt-5 block rounded-2xl bg-green-600 px-5 py-4 text-center text-sm font-semibold text-white"
            >
              Prijava / registracija
            </Link>
          </div>
        ) : null}

        {isLoading ? (
          <div className="mt-6 rounded-3xl bg-white p-5 shadow-sm">
            <p className="font-semibold text-slate-950">Nalagam ponudbe...</p>
          </div>
        ) : null}

        {provider ? (
          <div className="mt-6 rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">
              Prijavljen izvajalec
            </p>

            <h2 className="mt-1 text-xl font-bold text-slate-950">
              {provider.company_name}
            </h2>

            <p className="mt-2 text-sm font-semibold text-green-600">
              {provider.status}
            </p>
          </div>
        ) : null}

        {errorMessage ? (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-700">
            {errorMessage}
          </div>
        ) : null}

        {provider && !isLoading ? (
          <div className="mt-8 space-y-4">
            {offers.length === 0 ? (
              <div className="rounded-3xl bg-white p-5 shadow-sm">
                <p className="font-semibold text-slate-950">
                  Nimaš še oddanih ponudb.
                </p>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Poglej odprta opravila in oddaj prvo ponudbo.
                </p>

                <Link
                  href="/tasks"
                  className="mt-5 block rounded-2xl bg-green-600 px-5 py-4 text-center text-sm font-semibold text-white"
                >
                  Poglej odprta opravila
                </Link>
              </div>
            ) : (
              offers.map((offer) => {
                const task = getOfferTask(offer);

                return (
                  <article
                    key={offer.id}
                    className="rounded-3xl bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2 className="text-lg font-bold text-slate-950">
                          {task?.title || "Opravilo"}
                        </h2>

                        <p className="mt-1 text-sm text-slate-600">
                          📍 {task?.location || "Lokacija ni znana"}
                        </p>
                      </div>

                      <p className="font-bold text-slate-950">{offer.price}</p>
                    </div>

                    <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                      {offer.message}
                    </p>

                    <div className="mt-5 flex items-center justify-between gap-3">
                      <div className="space-y-2">
                        <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                          Ponudba:{" "}
                          {offerStatusLabels[offer.status] || offer.status}
                        </span>

                        {task ? (
                          <span className="ml-2 inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                            Task: {task.status}
                          </span>
                        ) : null}
                      </div>

                      {task ? (
                        <Link
                          href={`/tasks/${task.id}`}
                          className="rounded-2xl bg-green-600 px-4 py-3 text-sm font-semibold text-white"
                        >
                          Preglej
                        </Link>
                      ) : null}
                    </div>
                  </article>
                );
              })
            )}
          </div>
        ) : null}
      </section>
    </main>
  );
}