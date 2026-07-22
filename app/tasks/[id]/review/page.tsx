"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabase";
import { getTaskStatusLabel } from "../../../../lib/statusLabels";
import { ReviewForm } from "./ReviewForm";

type Task = {
  id: string;
  title: string;
  location: string;
  status: string;
};

type AcceptedOffer = {
  id: string;
  provider_id: string;
  status: string;
  provider_profiles:
    | {
        company_name: string;
        business_type: string;
      }
    | {
        company_name: string;
        business_type: string;
      }[]
    | null;
};

function getOfferProvider(offer: AcceptedOffer) {
  if (Array.isArray(offer.provider_profiles)) {
    return offer.provider_profiles[0] || null;
  }

  return offer.provider_profiles;
}

export default function ReviewPage() {
  const params = useParams<{ id: string }>();
  const taskId = params.id;

  const [task, setTask] = useState<Task | null>(null);
  const [offer, setOffer] = useState<AcceptedOffer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadReviewData() {
      setIsLoading(true);
      setErrorMessage("");

      const { data: taskData, error: taskError } = await supabase
        .from("tasks")
        .select("id, title, location, status")
        .eq("id", taskId)
        .single();

      if (taskError || !taskData) {
        setErrorMessage("Opravilo ni najdeno.");
        setIsLoading(false);
        return;
      }

      const currentTask = taskData as Task;
      setTask(currentTask);

      if (currentTask.status !== "confirmed") {
        setErrorMessage(
          "Oceno lahko oddaš šele po potrditvi opravljenega dela."
        );
        setIsLoading(false);
        return;
      }

      const { data: offerData, error: offerError } = await supabase
        .from("offers")
        .select(
          `
          id,
          provider_id,
          status,
          provider_profiles (
            company_name,
            business_type
          )
        `
        )
        .eq("task_id", taskId)
        .eq("status", "accepted")
        .single();

      if (offerError || !offerData) {
        setErrorMessage("Izbranega izvajalca ni bilo mogoče najti.");
        setIsLoading(false);
        return;
      }

      setOffer(offerData as unknown as AcceptedOffer);
      setIsLoading(false);
    }

    loadReviewData();
  }, [taskId]);

  if (isLoading) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-8">
        <section className="mx-auto max-w-md">
          <Link href="/" className="text-sm font-semibold text-blue-600">
            ← Nazaj
          </Link>

          <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
            <p className="font-semibold text-slate-950">
              Nalagam oddajo ocene...
            </p>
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
              {errorMessage || "Opravilo ni najdeno."}
            </p>
          </div>
        </section>
      </main>
    );
  }

  if (!offer) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-8">
        <section className="mx-auto max-w-md">
          <Link
            href={`/tasks/${task.id}`}
            className="text-sm font-semibold text-blue-600"
          >
            ← Nazaj na opravilo
          </Link>

          <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-red-600">
              {errorMessage || "Izbranega izvajalca ni bilo mogoče najti."}
            </p>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Oceno lahko oddaš samo za potrjeno opravilo z izbranim izvajalcem.
            </p>

            <Link
              href={`/tasks/${task.id}`}
              className="mt-5 block rounded-2xl bg-blue-600 px-5 py-4 text-center text-sm font-semibold text-white"
            >
              Nazaj na opravilo
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const provider = getOfferProvider(offer);

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link
          href={`/tasks/${task.id}`}
          className="text-sm font-semibold text-blue-600"
        >
          ← Nazaj na opravilo
        </Link>

        <div className="mt-6">
          <p className="text-sm font-semibold text-blue-600">Ocena</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Oceni opravljeno delo
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-600">
            Tvoja ocena pomaga drugim strankam izbrati zanesljive izvajalce.
          </p>
        </div>

        <div className="mt-6 rounded-3xl bg-blue-50 p-5">
          <p className="text-sm font-semibold text-blue-800">
            Pred oddajo ocene
          </p>

          <h2 className="mt-1 text-xl font-bold text-blue-950">
            Oceni celotno izkušnjo.
          </h2>

          <div className="mt-3 space-y-2 text-sm leading-6 text-blue-700">
            <p>• ali je bil izvajalec pravočasen</p>
            <p>• ali je delo opravil kakovostno</p>
            <p>• ali je bila komunikacija jasna</p>
            <p>• ali bi ga priporočil drugim strankam</p>
          </div>
        </div>

        <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-slate-500">Opravilo</p>

          <h2 className="mt-1 text-xl font-bold text-slate-950">
            {task.title}
          </h2>

          <div className="mt-3 space-y-2 text-sm text-slate-600">
            <p>📍 {task.location}</p>
            <p>📌 Status: {getTaskStatusLabel(task.status)}</p>
          </div>
        </div>

        <div className="mt-4 rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-slate-500">
            Izbrani izvajalec
          </p>

          <h2 className="mt-1 text-xl font-bold text-slate-950">
            {provider?.company_name || "Izvajalec"}
          </h2>

          <p className="mt-2 text-sm font-semibold text-green-600">
            {provider?.business_type || "Preverjen izvajalec"}
          </p>
        </div>

        <ReviewForm taskId={task.id} providerId={offer.provider_id} />
      </section>
    </main>
  );
}