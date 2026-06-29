"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { supabase } from "../../../../lib/supabase";

type ReviewFormProps = {
  taskId: string;
  providerId: string;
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

    const { error: reviewError } = await supabase.from("reviews").insert({
  task_id: taskId,
  provider_id: providerId,
  rating,
  comment,
});

if (reviewError) {
  setErrorMessage("Ocene ni bilo mogoče shraniti.");
  setIsSubmitting(false);
  console.error(reviewError);
  return;
}

const { error: taskError } = await supabase
  .from("tasks")
  .update({ status: "reviewed" })
  .eq("id", taskId);

if (taskError) {
  setErrorMessage("Ocena je bila shranjena, status opravila pa ni bil posodobljen.");
  setIsSubmitting(false);
  console.error(taskError);
  return;
}

router.push(`/tasks/${taskId}`);
router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
      <div>
        <label className="text-sm font-semibold text-slate-900">
          Ocena
        </label>

        <div className="mt-3 grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              className={`rounded-2xl px-4 py-3 text-sm font-bold ${
                rating === value
                  ? "bg-blue-600 text-white"
                  : "bg-white text-slate-900"
              }`}
            >
              {value}
            </button>
          ))}
        </div>

        <p className="mt-2 text-sm text-slate-600">
          Izbrana ocena: {rating}/5
        </p>
      </div>

      <div>
        <label className="text-sm font-semibold text-slate-900">
          Komentar
        </label>

        <textarea
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          required
          rows={5}
          placeholder="Npr. Izvajalec je prišel pravočasno in delo dobro opravil."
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
        disabled={isSubmitting}
        className="w-full rounded-2xl bg-blue-600 px-5 py-4 text-base font-semibold text-white shadow-sm disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {isSubmitting ? "Shranjujem..." : "Oddaj oceno"}
      </button>
    </form>
  );
}