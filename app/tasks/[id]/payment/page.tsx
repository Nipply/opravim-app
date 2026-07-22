"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabase";
import { PayTaskButton } from "./PayTaskButton";
import { formatEuroPrice } from "../../../../lib/formatters";
import { getTaskStatusLabel } from "../../../../lib/statusLabels";

type Task = {
  id: string;
  title: string;
  location: string;
  budget: string;
  status: string;
};

type AcceptedOffer = {
  id: string;
  task_id: string;
  provider_id: string;
  price: string;
  message: string;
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

export default function PaymentPage() {
  const params = useParams<{ id: string }>();
  const taskId = params.id;

  const [task, setTask] = useState<Task | null>(null);
  const [offer, setOffer] = useState<AcceptedOffer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadPaymentData() {
      setIsLoading(true);
      setErrorMessage("");

      const { data: taskData, error: taskError } = await supabase
        .from("tasks")
        .select("id, title, location, budget, status")
        .eq("id", taskId)
        .single();

      if (taskError || !taskData) {
        setErrorMessage("Opravilo ni najdeno.");
        setIsLoading(false);
        return;
      }

      const { data: offerData, error: offerError } = await supabase
        .from("offers")
        .select(
          `
          id,
          task_id,
          provider_id,
          price,
          message,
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
        setTask(taskData as Task);
        setErrorMessage("Ni izbrane ponudbe.");
        setIsLoading(false);
        return;
      }

      setTask(taskData as Task);
      setOffer(offerData as unknown as AcceptedOffer);
      setIsLoading(false);
    }

    loadPaymentData();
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
              Nalagam plačilo...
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
              {errorMessage || "Ni izbrane ponudbe."}
            </p>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Najprej moraš izbrati eno ponudbo. Šele potem lahko nadaljuješ na
              plačilo.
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
          <p className="text-sm font-semibold text-blue-600">Plačilo</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Potrdi demo plačilo
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-600">
            To je zadnji demo korak pred začetkom dela. Po potrditvi se bo
            opravilo premaknilo v status plačano.
          </p>
        </div>

        <div className="mt-6 rounded-3xl bg-yellow-50 p-5 shadow-sm">
          <p className="text-sm font-semibold text-yellow-800">
            Demo plačilo — brez prenosa denarja
          </p>

          <h2 className="mt-1 text-xl font-bold text-yellow-950">
            Denar se trenutno ne prenese nikamor.
          </h2>

          <p className="mt-3 text-sm leading-6 text-yellow-800">
            S klikom na “Plačaj demo” aplikacija samo spremeni status opravila v
            plačano. V pravi verziji bo tukaj marketplace payment provider.
          </p>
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
            Izbrana ponudba
          </p>

          <h2 className="mt-1 text-xl font-bold text-slate-950">
            {provider?.company_name || "Izvajalec"}
          </h2>

          <p className="mt-2 text-sm font-semibold text-green-600">
            {provider?.business_type || "Preverjen izvajalec"}
          </p>

          <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
            {offer.message}
          </p>
        </div>

        <div className="mt-4 rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-slate-500">
            Povzetek plačila
          </p>

          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-slate-600">Cena ponudbe</p>
              <p className="font-bold text-slate-950">
                {formatEuroPrice(offer.price)}
              </p>
            </div>

            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-slate-600">Platform fee</p>
              <p className="font-bold text-slate-950">Kasneje</p>
            </div>

            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-slate-600">Prenos denarja</p>
              <p className="font-bold text-yellow-700">Demo</p>
            </div>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between gap-4">
              <p className="font-semibold text-slate-950">
                Za plačilo danes
              </p>

              <p className="text-xl font-bold text-slate-950">
                {formatEuroPrice(offer.price)}
              </p>
            </div>

            <p className="mt-2 text-xs leading-5 text-slate-500">
              Ta znesek je prikazan samo za demo flow. Dejanska kartična ali
              bančna transakcija še ni vključena.
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-3xl bg-blue-50 p-5">
          <p className="text-sm font-semibold text-blue-800">
            Kaj se zgodi po potrditvi?
          </p>

          <div className="mt-3 space-y-2 text-sm leading-6 text-blue-700">
            <p>1. Opravilo se označi kot plačano.</p>
            <p>2. Izvajalec lahko začne delo.</p>
            <p>3. Po zaključku boš delo lahko potrdil in oddal oceno.</p>
          </div>
        </div>

        <PayTaskButton taskId={task.id} taskStatus={task.status} />
      </section>
    </main>
  );
}