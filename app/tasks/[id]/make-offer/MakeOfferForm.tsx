/* "use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { supabase } from "../../../lib/supabase";

type ProviderProfile = {
  id: string;
  company_name: string;
};

type MakeOfferFormProps = {
  taskId: string;
  providers: ProviderProfile[];
};

export function MakeOfferForm({ taskId, providers }: MakeOfferFormProps) {
  const router = useRouter();

  const [providerId, setProviderId] = useState(providers[0]?.id || "");
  const [price, setPrice] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!providerId) {
      setErrorMessage("Najprej mora obstajati vsaj en odobren izvajalec.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    const { error } = await supabase.from("offers").insert({
      task_id: taskId,
      provider_id: providerId,
      price,
      message,
      status: "pending",
    });

    if (error) {
      setErrorMessage("Ponudbe ni bilo mogoče oddati.");
      setIsSubmitting(false);
      console.error(error);
      return;
    }

    router.push(`/tasks/${taskId}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
      <div>
        <label className="text-sm font-semibold text-slate-900">
          Izvajalec
        </label>

        <select
          value={providerId}
          onChange={(event) => setProviderId(event.target.value)}
          required
          className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
        >
          {providers.length === 0 ? (
            <option value="">Ni odobrenih izvajalcev</option>
          ) : (
            providers.map((provider) => (
              <option key={provider.id} value={provider.id}>
                {provider.company_name}
              </option>
            ))
          )}
        </select>
      </div>

      <div>
        <label className="text-sm font-semibold text-slate-900">
          Cena ponudbe
        </label>

        <input
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          required
          placeholder="npr. 85 €"
          className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
        />
      </div>

      <div>
        <label className="text-sm font-semibold text-slate-900">
          Sporočilo stranki
        </label>

        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          required
          rows={5}
          placeholder="Npr. Lahko pridem jutri popoldne. Cena vključuje prihod in delo."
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
        disabled={isSubmitting || providers.length === 0}
        className="w-full rounded-2xl bg-green-600 px-5 py-4 text-base font-semibold text-white shadow-sm disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {isSubmitting ? "Oddajam..." : "Oddaj ponudbo"}
      </button>
    </form>
  );
}*/