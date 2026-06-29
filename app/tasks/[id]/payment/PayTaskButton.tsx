"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "../../../../lib/supabase";

type PayTaskButtonProps = {
  taskId: string;
};

export function PayTaskButton({ taskId }: PayTaskButtonProps) {
  const router = useRouter();
  const [isPaying, setIsPaying] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function payTask() {
    setIsPaying(true);
    setErrorMessage("");

    const { error } = await supabase
      .from("tasks")
      .update({ status: "paid" })
      .eq("id", taskId);

    if (error) {
      setErrorMessage("Plačila ni bilo mogoče potrditi.");
      setIsPaying(false);
      console.error(error);
      return;
    }

    router.push(`/tasks/${taskId}`);
    router.refresh();
  }

  return (
    <div className="mt-6">
      {errorMessage ? (
        <div className="mb-3 rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-700">
          {errorMessage}
        </div>
      ) : null}

      <button
        type="button"
        disabled={isPaying}
        onClick={payTask}
        className="w-full rounded-2xl bg-blue-600 px-5 py-4 text-base font-semibold text-white shadow-sm disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {isPaying ? "Procesiram..." : "Plačaj demo"}
      </button>
    </div>
  );
}