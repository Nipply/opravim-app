"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AcceptOfferButton } from "../../../components/AcceptOfferButton";
import { TaskStatusActionButton } from "../../../components/TaskStatusActionButton";
import { supabase } from "../../../lib/supabase";
import { formatEuroPrice } from "../../../lib/formatters";
import {
  getOfferStatusLabel,
  getTaskStatusLabel,
} from "../../../lib/statusLabels";

type Task = {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  budget: string;
  preferred_time: string | null;
  status: string;
  created_at: string;
  customer_id: string | null;
};

type UserRole = "customer" | "provider" | "admin" | "";

type Offer = {
  id: string;
  task_id: string;
  provider_id: string;
  price: string;
  message: string;
  status: string;
  created_at: string;
  provider_profiles:
    | {
        company_name: string;
        business_type: string;
        user_id: string | null;
      }
    | {
        company_name: string;
        business_type: string;
        user_id: string | null;
      }[]
    | null;
};

function getOfferProvider(offer: Offer) {
  if (Array.isArray(offer.provider_profiles)) {
    return offer.provider_profiles[0] || null;
  }

  return offer.provider_profiles;
}

function getTaskStatusMessage(status: string) {
  if (status === "published") {
    return {
      title: "Opravilo je odprto",
      description:
        "Izvajalci lahko oddajo ponudbe. Stranka lahko izbere najboljšo ponudbo ali prekliče opravilo.",
    };
  }

  if (status === "assigned") {
    return {
      title: "Ponudba je izbrana",
      description:
        "Naslednji korak je demo plačilo. Ko je plačilo potrjeno, lahko izvajalec začne delo.",
    };
  }

  if (status === "paid") {
    return {
      title: "Plačilo je potrjeno",
      description:
        "Izvajalec lahko zdaj začne delo in status premakne v izvajanje.",
    };
  }

  if (status === "in_progress") {
    return {
      title: "Delo je v teku",
      description:
        "Izvajalec opravlja delo. Ko konča, ga označi kot opravljeno.",
    };
  }

  if (status === "completed") {
    return {
      title: "Delo čaka na potrditev",
      description:
        "Izvajalec je delo označil kot opravljeno. Stranka mora potrditi, da je delo zaključeno.",
    };
  }

  if (status === "confirmed") {
    return {
      title: "Delo je potrjeno",
      description:
        "Stranka lahko zdaj odda oceno in zaključi opravilo.",
    };
  }

  if (status === "reviewed") {
    return {
      title: "Opravilo je zaključeno",
      description:
        "Stranka je oddala oceno. Opravilo je zaključeno.",
    };
  }

  if (status === "cancelled") {
    return {
      title: "Opravilo je preklicano",
      description:
        "To opravilo ni več odprto za ponudbe.",
    };
  }

  return {
    title: "Status opravila",
    description: "Trenutno stanje opravila je prikazano spodaj.",
  };
}

export default function TaskPage() {
  const params = useParams<{ id: string }>();
  const taskId = params.id;

  const [task, setTask] = useState<Task | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole>("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    async function loadTask() {
      setIsLoading(true);
      setErrorMessage("");

      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;

      if (user) {
        setCurrentUserId(user.id);

        const { data: profileData } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        setUserRole((profileData?.role || "") as UserRole);
      }

      const { data: taskData, error: taskError } = await supabase
        .from("tasks")
        .select("*")
        .eq("id", taskId)
        .single();

      if (taskError || !taskData) {
        setTask(null);
        setErrorMessage("Tega opravila nismo mogli najti v bazi.");
        setIsLoading(false);
        return;
      }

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
          provider_profiles (
            company_name,
            business_type,
            user_id
          )
        `
        )
        .eq("task_id", taskId)
        .order("created_at", { ascending: false });

      if (offersError) {
        setErrorMessage(
          "Opravilo je bilo najdeno, ponudb pa ni bilo mogoče naložiti."
        );
        console.error(offersError);
        setTask(taskData as Task);
        setOffers([]);
        setIsLoading(false);
        return;
      }

      setTask(taskData as Task);
      setOffers((offersData || []) as unknown as Offer[]);
      setIsLoading(false);
    }

    loadTask();
  }, [taskId]);

  if (isLoading) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-8">
        <section className="mx-auto max-w-md">
          <Link href="/" className="text-sm font-semibold text-blue-600">
            ← Nazaj
          </Link>

          <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
            <p className="font-semibold text-slate-950">Nalagam opravilo...</p>
          </div>
        </section>
      </main>
    );
  }

  if (!task) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-8">
        <section className="mx-auto max-w-md">
          <Link href="/" className="text-sm font-semibold text-blue-600">
            ← Nazaj
          </Link>

          <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-red-600">
              Opravilo ni najdeno
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              Nekaj je šlo narobe.
            </h1>

            <p className="mt-4 text-base leading-7 text-slate-600">
              {errorMessage || "Tega opravila nismo mogli najti v bazi."}
            </p>
          </div>
        </section>
      </main>
    );
  }

  const isCustomerOwner = currentUserId === task.customer_id;
  const isAdmin = userRole === "admin";
  const isCustomer = userRole === "customer";
  const isProvider = userRole === "provider";

  const acceptedOffer = offers.find((offer) => offer.status === "accepted");
  const acceptedProvider = acceptedOffer ? getOfferProvider(acceptedOffer) : null;

  const isAcceptedProvider =
    acceptedProvider?.user_id !== null &&
    acceptedProvider?.user_id === currentUserId;

  const hasCurrentProviderOffer = offers.some((offer) => {
    const provider = getOfferProvider(offer);

    return provider?.user_id === currentUserId;
  });

  const canMakeOffer =
    isProvider &&
    task.status === "published" &&
    !isCustomerOwner &&
    !hasCurrentProviderOffer;

  const canAcceptOffers =
    (isCustomerOwner || isAdmin) && task.status === "published";

  const canContinueToPayment =
    (isCustomerOwner || isAdmin) && task.status === "assigned";

  const canProviderMoveWorkForward =
    isAcceptedProvider &&
    (task.status === "paid" || task.status === "in_progress");

  const canCustomerConfirmWork =
    (isCustomerOwner || isAdmin) && task.status === "completed";

  const canReview =
    (isCustomerOwner || isAdmin) && task.status === "confirmed";

  const canCancelTask = isCustomerOwner && task.status === "published";

  const statusMessage = getTaskStatusMessage(task.status);

  async function cancelTask() {
    if (!task) {
      return;
    }

    const confirmed = window.confirm(
      "Ali res želiš preklicati to opravilo? Po preklicu ga ne bo mogoče več odpreti za ponudbe."
    );

    if (!confirmed) {
      return;
    }

    setIsCancelling(true);
    setErrorMessage("");

    const { error } = await supabase.rpc("cancel_own_published_task", {
      task_id: task.id,
    });

    if (error) {
      setErrorMessage("Opravila ni bilo mogoče preklicati.");
      setIsCancelling(false);
      console.error(error);
      return;
    }

    setTask({
      ...task,
      status: "cancelled",
    });

    setIsCancelling(false);
  }

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link href="/" className="text-sm font-semibold text-blue-600">
          ← Nazaj
        </Link>

        <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-green-600">Opravilo</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            {task.title}
          </h1>

          <p className="mt-3 text-lg font-semibold text-slate-900">
            {formatEuroPrice(task.budget)}
          </p>

          <div className="mt-5 space-y-3 text-sm text-slate-600">
            <p>📍 {task.location}</p>
            <p>📅 {task.preferred_time || "Termin po dogovoru"}</p>
            <p>🏷️ {task.category}</p>
            <p>📌 Status: {getTaskStatusLabel(task.status)}</p>
          </div>

          <div className="mt-6 rounded-2xl bg-blue-50 p-4">
            <p className="text-sm font-semibold text-blue-800">
              Kaj se dogaja zdaj?
            </p>

            <h2 className="mt-1 font-bold text-blue-950">
              {statusMessage.title}
            </h2>

            <p className="mt-2 text-sm leading-6 text-blue-700">
              {statusMessage.description}
            </p>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-6">
            <h2 className="font-semibold text-slate-950">Opis opravila</h2>

            <p className="mt-2 leading-7 text-slate-600">
              {task.description}
            </p>
          </div>

          {canMakeOffer ? (
            <div className="mt-6">
              <Link
                href={`/tasks/${task.id}/make-offer`}
                className="block w-full rounded-2xl bg-green-600 px-5 py-4 text-center text-base font-semibold text-white shadow-sm"
              >
                Oddaj ponudbo
              </Link>
            </div>
          ) : null}

          {isProvider && hasCurrentProviderOffer && task.status === "published" ? (
            <div className="mt-6 rounded-2xl bg-green-50 p-4 text-sm font-semibold text-green-700">
              Za to opravilo si že oddal ponudbo.
            </div>
          ) : null}

          {!canMakeOffer && task.status === "published" && isCustomer ? (
            <div className="mt-6 rounded-2xl bg-slate-100 p-4 text-sm font-medium text-slate-600">
              To je odprto opravilo. Ponudbe lahko oddajajo samo odobreni
              izvajalci.
            </div>
          ) : null}

          {task.status !== "published" && task.status !== "cancelled" ? (
            <div className="mt-6 rounded-2xl bg-slate-100 p-4 text-sm font-medium text-slate-600">
              Ponudb za to opravilo ni več mogoče oddati, ker opravilo ni več
              odprto.
            </div>
          ) : null}

          {task.status === "cancelled" ? (
            <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700">
              To opravilo je bilo preklicano.
            </div>
          ) : null}

          {canCancelTask ? (
            <button
              type="button"
              onClick={cancelTask}
              disabled={isCancelling}
              className="mt-4 w-full rounded-2xl border border-red-200 bg-white px-5 py-4 text-center text-base font-semibold text-red-600 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
            >
              {isCancelling ? "Preklicujem..." : "Prekliči opravilo"}
            </button>
          ) : null}

          {canProviderMoveWorkForward || canCustomerConfirmWork ? (
            <TaskStatusActionButton
              taskId={task.id}
              currentStatus={task.status}
            />
          ) : null}

          {canReview ? (
            <Link
              href={`/tasks/${task.id}/review`}
              className="mt-4 block w-full rounded-2xl bg-blue-600 px-5 py-4 text-center text-base font-semibold text-white shadow-sm"
            >
              Oddaj oceno
            </Link>
          ) : task.status === "reviewed" ? (
            <div className="mt-4 rounded-2xl bg-green-100 p-4 text-sm font-semibold text-green-700">
              Ocena je bila oddana.
            </div>
          ) : null}
        </div>

        <div className="mt-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-blue-600">Ponudbe</p>

              <h2 className="mt-1 text-xl font-bold text-slate-950">
                Prejete ponudbe
              </h2>
            </div>

            <p className="text-sm font-semibold text-slate-500">
              {offers.length}
            </p>
          </div>

          {errorMessage && task ? (
            <div className="mt-4 rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-700">
              {errorMessage}
            </div>
          ) : null}

          <div className="mt-4 space-y-4">
            {offers.length === 0 ? (
              <div className="rounded-3xl bg-white p-5 shadow-sm">
                <p className="font-semibold text-slate-950">
                  Za to opravilo še ni ponudb.
                </p>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Ko izvajalec odda ponudbo, se bo prikazala tukaj.
                </p>
              </div>
            ) : (
              offers.map((offer) => {
                const provider = getOfferProvider(offer);

                return (
                  <article
                    key={offer.id}
                    className="rounded-3xl bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-bold text-slate-950">
                          {provider?.company_name || "Izvajalec"}
                        </h3>

                        <p className="mt-1 text-sm font-semibold text-green-600">
                          {provider?.business_type || "Preverjen izvajalec"}
                        </p>
                      </div>

                      <p className="text-lg font-bold text-slate-950">
                        {formatEuroPrice(offer.price)}
                      </p>
                    </div>

                    <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                      {offer.message}
                    </p>

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-700">
                        {getOfferStatusLabel(offer.status)}
                      </span>

                      {offer.status === "accepted" && canContinueToPayment ? (
                        <Link
                          href={`/tasks/${task.id}/payment`}
                          className="rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white"
                        >
                          Nadaljuj na plačilo
                        </Link>
                      ) : offer.status === "accepted" &&
                        task.status !== "assigned" ? (
                        <span className="rounded-2xl bg-green-100 px-4 py-3 text-sm font-semibold text-green-700">
                          Sprejeto
                        </span>
                      ) : canAcceptOffers ? (
                        <AcceptOfferButton
                          offerId={offer.id}
                          taskId={task.id}
                          status={offer.status}
                          taskStatus={task.status}
                        />
                      ) : null}
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </section>
    </main>
  );
}