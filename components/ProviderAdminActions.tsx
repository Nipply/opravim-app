"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "../lib/supabase";

type ProviderAdminActionsProps = {
  providerId: string;
  userId: string | null;
};

export function ProviderAdminActions({
  providerId,
  userId,
}: ProviderAdminActionsProps) {
  const router = useRouter();
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function updateProviderStatus(status: "approved" | "rejected") {
    setIsUpdating(true);
    setErrorMessage("");

    const { error: providerError } = await supabase
      .from("provider_profiles")
      .update({ status })
      .eq("id", providerId);

    if (providerError) {
      setErrorMessage("Statusa izvajalca ni bilo mogoče posodobiti.");
      setIsUpdating(false);
      console.error(providerError);
      return;
    }

    if (status === "approved" && userId) {
      const { error: profileError } = await supabase
        .from("profiles")
        .update({ role: "provider" })
        .eq("id", userId);

      if (profileError) {
        setErrorMessage(
          "Izvajalec je bil odobren, role uporabnika pa ni bilo mogoče posodobiti."
        );
        setIsUpdating(false);
        console.error(profileError);
        return;
      }
    }

    router.refresh();
  }

  return (
    <div className="mt-5">
      {errorMessage ? (
        <div className="mb-3 rounded-2xl bg-red-50 p-3 text-sm font-medium text-red-700">
          {errorMessage}
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={isUpdating}
          onClick={() => updateProviderStatus("approved")}
          className="rounded-2xl bg-green-600 px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {isUpdating ? "Shranjujem..." : "Odobri"}
        </button>

        <button
          type="button"
          disabled={isUpdating}
          onClick={() => updateProviderStatus("rejected")}
          className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
        >
          Zavrni
        </button>
      </div>
    </div>
  );
}