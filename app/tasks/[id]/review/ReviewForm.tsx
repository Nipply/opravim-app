"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { supabase } from "../../../../lib/supabase";

type ReviewFormProps = {
  taskId: string;
  providerId: string;
};

const ratingLabels: Record<number, string> = {
  1: "Slabo",
  2: "Pod pričakovanji",
  3: "V redu",
  4: "Zelo dobro",
  5: "Odlično",
};

export function ReviewForm({ taskId, providerId }: ReviewFormProps) {
  const router = useRouter();

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSubmitting(true);
    setErrorMessage("");

    const { error } = await supabase.rpc(
      "create_review_for_own_confirmed_task",
      {
        review_task_id: taskId,
        review_provider_id: providerId,
        review_rating: rating,
        review_comment: comment,
      }
    );

    if (error) {
      setErrorMessage("Ocene ni bilo mogoče shraniti.");
      setIsSubmitting(false);
      console.error(error);
      return;
    }

    router.push(`/tasks/${taskId}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
      <div className="rounded-3xl bg-white p-5 shadow-sm">
        <label className="text-sm font-semibold text-slate-900">Ocena</label>

        <div className="mt-3 grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              className={`rounded-2xl px-3 py-3 text-sm font-bold ${
                rating === value
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-900"
              }`}
            >
              {value}
            </button>
          ))}
        </div>

        <p className="mt-3 text-sm font-semibold text-slate-900">
          {rating}/5 — {ratingLabels[rating]}
        </p>

        <p className="mt-1 text-sm leading-6 text-slate-600">
          Izberi oceno, ki najbolje opiše tvojo izkušnjo z izvajalcem.
        </p>
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-sm">
        <label className="text-sm font-semibold text-slate-900">
          Komentar
        </label>

        <p className="mt-1 text-sm leading-6 text-slate-600">
          Napiši kratek komentar, ki bo drugim strankam pomagal razumeti, kako
          je delo potekalo.
        </p>

        <textarea
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          required
          rows={6}
          placeholder="Npr. Izvajalec je prišel pravočasno, jasno komuniciral in delo dobro opravil. Priporočam."
          className="mt-3 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
        />

        <div className="mt-3 rounded-2xl bg-slate-50 p-4 text-xs leading-5 text-slate-500">
          <p className="font-semibold text-slate-700">Dober komentar omeni:</p>

          <p className="mt-2">
            kakovost dela, točnost, komunikacijo in ali bi izvajalca priporočil
            drugim.
          </p>
        </div>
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
        {isSubmitting ? "Shranjujem..." : "Oddaj oceno"}
      </button>
    </form>
  );
}