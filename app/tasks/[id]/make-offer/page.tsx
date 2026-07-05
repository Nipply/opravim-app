"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabase";
import { formatEuroPrice } from "../../../lib/formatters";
import { getProviderStatusLabel } from "../../../lib/statusLabels";

type Task = {
  id: string;
  title: string;
  location: string;
  budget: string;
};

type ProviderProfile = {
  id: string;
  company_name: string;
  status: string;
};

export default function MakeOfferPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const taskId = params.id;

  const [task, setTask] = useState<Task | null>(null);
  const [provider, setProvider] = useState<ProviderProfile | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [price, setPrice] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadPageData() {
      setIsLoading(true);
      setErrorMessage("");

      const { data: userData } = await supabase.auth.getUser();

      if (!userData.user) {
        setErrorMessage("Za oddajo ponudbe se moraš najprej prijaviti.");
        setIsLoading(false);
        return;
      }

      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", userData.user.id)
        .single();

      if (profileError || !profileData) {
        setErrorMessage("Tvoj profil ni bil najden.");
        setIsLoading(false);
        return;
      }

      setUserRole(profileData.role);

      if (profileData.role !== "provider") {
        setErrorMessage("Ponudbo lahko odda samo uporabnik z vlogo izvajalec.");
        setIsLoading(false);
        return;
      }

      const { data: taskData, error: taskError } = await supabase
        .from("tasks")
        .select("id, title, location, budget")
        .eq("id", taskId)
        .single();

      if (taskError || !taskData) {
        setErrorMessage("Opravila ni bilo mogoče najti.");
        setIsLoading(false);
        return;
      }

      const { data: providerData, error: providerError } = await supabase
        .from("provider_profiles")
        .select("id, company_name, status")
        .eq("user_id", userData.user.id)
        .eq("status", "approved")
        .single();

      if (providerError || !providerData) {
        setErrorMessage(
          "Za oddajo ponudbe potrebuješ odobren izvajalski profil."
        );
        setTask(taskData as Task);
        setIsLoading(false);
        return;
      }

      setTask(taskData as Task);
      setProvider(providerData as ProviderProfile);
      setIsLoading(false);
    }

    loadPageData();
  }, [taskId]);

  function handlePriceChange(value: string) {
    const normalizedValue = value.replace(",", ".");

    const cleanedValue = normalizedValue
      .replace(/[^0-9.]/g, "")
      .replace(/(\..*)\./g, "$1");

    const [wholePart, decimalPart] = cleanedValue.split(".");

    if (decimalPart !== undefined) {
      setPrice(`${wholePart}.${decimalPart.slice(0, 2)}`);
      return;
    }

    setPrice(wholePart);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!provider || !task) {
      setErrorMessage("Manjkajo podatki za oddajo ponudbe.");
      return;
    }

    if (!price) {
      setErrorMessage("Vnesi ceno ponudbe kot številko.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    const { error } = await supabase.from("offers").insert({
      task_id: task.id,
      provider_id: provider.id,
      price,
      message,
      status: "pending",
    });

    if (error) {
      if (error.code === "23505") {
        setErrorMessage("Za to opravilo si že oddal ponudbo.");
      } else {
        setErrorMessage("Ponudbe ni bilo mogoče oddati.");
        console.error(error);
      }

      setIsSubmitting(false);
      return;
    }

    router.push(`/tasks/${task.id}`);
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link
          href={task ? `/tasks/${task.id}` : "/tasks"}
          className="text-sm font-semibold text-blue-600"
        >
          ← Nazaj
        </Link>

        <div className="mt-6">
          <p className="text-sm font-semibold text-green-600">Ponudba</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Oddaj ponudbo
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-600">
            Dobra ponudba pomaga stranki razumeti ceno, obseg dela in kdaj lahko
            začneš.
          </p>
        </div>

        {isLoading ? (
          <div className="mt-6 rounded-3xl bg-white p-5 shadow-sm">
            <p className="font-semibold text-slate-950">Nalagam...</p>
          </div>
        ) : null}

        {task ? (
          <div className="mt-6 rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">Opravilo</p>

            <h2 className="mt-1 text-xl font-bold text-slate-950">
              {task.title}
            </h2>

            <p className="mt-2 text-sm text-slate-600">📍 {task.location}</p>

            <p className="mt-1 text-sm font-semibold text-slate-900">
              Budget: {formatEuroPrice(task.budget)}
            </p>
          </div>
        ) : null}

        {provider ? (
          <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">
              Oddajaš kot izvajalec
            </p>

            <h2 className="mt-1 text-xl font-bold text-slate-950">
              {provider.company_name}
            </h2>

            <p className="mt-2 text-sm font-semibold text-green-600">
              {getProviderStatusLabel(provider.status)}
            </p>
          </div>
        ) : null}

        {provider && task ? (
          <div className="mt-4 rounded-3xl bg-green-50 p-5">
            <p className="text-sm font-semibold text-green-700">
              Nasvet za dobro ponudbo
            </p>

            <h2 className="mt-1 text-xl font-bold text-green-950">
              Povej stranki, kaj točno dobi.
            </h2>

            <div className="mt-3 space-y-2 text-sm leading-6 text-green-800">
              <p>• kaj je vključeno v ceno</p>
              <p>• kdaj lahko začneš</p>
              <p>• koliko časa približno traja delo</p>
              <p>• ali so material, potni stroški ali dodatki vključeni</p>
            </div>
          </div>
        ) : null}

        {errorMessage ? (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-700">
            {errorMessage}
          </div>
        ) : null}

        {errorMessage && !provider ? (
          <Link
            href="/"
            className="mt-4 block rounded-2xl bg-blue-600 px-5 py-4 text-center text-sm font-semibold text-white"
          >
            Nazaj na moj pogled
          </Link>
        ) : null}

        {provider && task ? (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label className="text-sm font-semibold text-slate-900">
                Cena ponudbe
              </label>

              <div className="mt-2 flex items-center rounded-2xl border border-slate-200 bg-white px-4 py-4 focus-within:border-blue-500">
                <input
                  value={price}
                  onChange={(event) => handlePriceChange(event.target.value)}
                  required
                  inputMode="decimal"
                  placeholder="npr. 85 ali 85,50"
                  className="w-full bg-transparent text-slate-900 outline-none"
                />

                <span className="ml-3 text-sm font-semibold text-slate-500">
                  €
                </span>
              </div>

              <p className="mt-2 text-xs leading-5 text-slate-500">
                Vpiši končno ceno ponudbe. Znak € app doda sam.
              </p>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-900">
                Sporočilo stranki
              </label>

              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                required
                rows={6}
                placeholder="Primer: Pozdravljeni, delo lahko opravim ta teden. V ceno je vključeno delo in osnovni material. Pred začetkom bi si ogledal stanje in potrdil podrobnosti."
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
              />

              <div className="mt-3 rounded-2xl bg-white p-4 text-xs leading-5 text-slate-500 shadow-sm">
                <p className="font-semibold text-slate-700">
                  Primer dobre ponudbe:
                </p>

                <p className="mt-2">
                  “Pozdravljeni, delo lahko opravim v petek dopoldne. V ceno je
                  vključeno delo, prihod na lokacijo in osnovni material. Delo
                  običajno traja približno 2 uri.”
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-2xl bg-green-600 px-5 py-4 text-base font-semibold text-white shadow-sm disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isSubmitting ? "Oddajam..." : "Oddaj ponudbo"}
            </button>
          </form>
        ) : null}
      </section>
    </main>
  );
}