"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

type Task = {
  id: string;
  title: string;
  location: string;
  budget: string;
  status: string;
  preferred_time: string | null;
};

type Offer = {
  id: string;
  task_id: string;
  provider_id: string;
  price: string;
  message: string;
  status: string;
  created_at: string;
  tasks: Task | Task[] | null;
};

type ProviderProfile = {
  id: string;
  company_name: string;
  status: string;
};

const offerStatusLabels: Record<string, string> = {
  pending: "Čaka",
  accepted: "Sprejeta",
  rejected: "Zavrnjena",
};

const taskStatusLabels: Record<string, string> = {
  published: "Odprto",
  assigned: "Čaka plačilo",
  paid: "Plačano",
  in_progress: "V izvajanju",
  completed: "Čaka potrditev stranke",
  confirmed: "Potrjeno",
  reviewed: "Zaključeno",
  cancelled: "Preklicano",
};

const providerGroups = [
  {
    title: "Oddane ponudbe",
    description: "Ponudbe, ki še čakajo odločitev stranke.",
    match: (offer: Offer, task: Task | null) =>
      offer.status === "pending" && task?.status === "published",
  },
  {
    title: "Izbrano — čaka plačilo",
    description: "Stranka je sprejela tvojo ponudbo, zdaj čaka plačilo.",
    match: (offer: Offer, task: Task | null) =>
      offer.status === "accepted" && task?.status === "assigned",
  },
  {
    title: "Plačano",
    description: "Plačilo je potrjeno, lahko začneš delo.",
    match: (offer: Offer, task: Task | null) =>
      offer.status === "accepted" && task?.status === "paid",
  },
  {
    title: "V izvajanju",
    description: "Delo je trenutno v teku.",
    match: (offer: Offer, task: Task | null) =>
      offer.status === "accepted" && task?.status === "in_progress",
  },
  {
    title: "Čaka potrditev stranke",
    description: "Delo si označil kot opravljeno, stranka ga mora potrditi.",
    match: (offer: Offer, task: Task | null) =>
      offer.status === "accepted" && task?.status === "completed",
  },
  {
    title: "Zaključeno",
    description: "Zaključena, potrjena ali ocenjena dela.",
    match: (offer: Offer, task: Task | null) =>
      offer.status === "accepted" &&
      (task?.status === "confirmed" || task?.status === "reviewed"),
  },
  {
    title: "Preklicano",
    description: "Opravila, ki jih je stranka preklicala.",
    match: (_offer: Offer, task: Task | null) => task?.status === "cancelled",
  },
  {
    title: "Neizbrane ponudbe",
    description: "Ponudbe, ki jih stranka ni izbrala.",
    match: (offer: Offer) => offer.status === "rejected",
  },
];

function formatEuroPrice(value: string) {
  if (!value) {
    return "";
  }

  const numberValue = Number(value);

  if (Number.isNaN(numberValue)) {
    return `${value} €`;
  }

  return `${numberValue.toFixed(2).replace(".", ",")} €`;
}

function getOfferTask(offer: Offer) {
  if (Array.isArray(offer.tasks)) {
    return offer.tasks[0] || null;
  }

  return offer.tasks;
}

function OfferCard({ offer }: { offer: Offer }) {
  const task = getOfferTask(offer);

  return (
    <article className="rounded-3xl bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-950">
            {task?.title || "Opravilo"}
          </h3>

          <div className="mt-2 space-y-2 text-sm text-slate-600">
            <p>📍 {task?.location || "Lokacija ni znana"}</p>
            <p>📅 {task?.preferred_time || "Termin po dogovoru"}</p>
          </div>
        </div>

        <p className="font-bold text-slate-950">
  {formatEuroPrice(offer.price)}
</p>
      </div>

      <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
        {offer.message}
      </p>

      <div className="mt-5 flex items-center justify-between gap-3">
        <div className="space-y-2">
          <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            Ponudba: {offerStatusLabels[offer.status] || offer.status}
          </span>

          {task ? (
            <span className="ml-2 inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              Task: {taskStatusLabels[task.status] || task.status}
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
}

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
            status,
            preferred_time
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
            Moje delo
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-600">
            Tukaj vidiš svoje ponudbe in dela razdeljena po trenutnem stanju.
          </p>
        </div>

        {!isLoggedIn && !isLoading ? (
          <div className="mt-6 rounded-3xl bg-white p-5 shadow-sm">
            <p className="font-semibold text-slate-950">
              Za ogled svojega dela se moraš prijaviti.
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
          <div className="mt-8">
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
              <div className="space-y-8">
                {providerGroups.map((group) => {
                  const groupOffers = offers.filter((offer) =>
                    group.match(offer, getOfferTask(offer))
                  );

                  return (
                    <section key={group.title}>
                      <div className="mb-3 flex items-end justify-between gap-4">
                        <div>
                          <h2 className="text-xl font-bold text-slate-950">
                            {group.title}
                          </h2>

                          <p className="mt-1 text-sm leading-6 text-slate-600">
                            {group.description}
                          </p>
                        </div>

                        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600 shadow-sm">
                          {groupOffers.length}
                        </span>
                      </div>

                      {groupOffers.length === 0 ? (
                        <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-5">
                          <p className="text-sm font-medium text-slate-500">
                            Trenutno ni ponudb v tej skupini.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {groupOffers.map((offer) => (
                            <OfferCard key={offer.id} offer={offer} />
                          ))}
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            )}
          </div>
        ) : null}
      </section>
    </main>
  );
}