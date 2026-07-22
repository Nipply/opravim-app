"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "../../../../lib/supabase";
import { getTaskStatusLabel } from "../../../../lib/statusLabels";

type PayTaskButtonProps = {
  taskId: string;
  taskStatus: string;
};

export function PayTaskButton({ taskId, taskStatus }: PayTaskButtonProps) {
  const router = useRouter();
  const [isPaying, setIsPaying] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const canPay = taskStatus === "assigned";

  async function payTask() {
    if (!canPay) {
      return;
    }

    setIsPaying(true);
    setErrorMessage("");

    const { error } = await supabase.rpc("pay_for_own_assigned_task", {
      task_id: taskId,
    });

    if (error) {
      setErrorMessage("Plačila ni bilo mogoče potrditi.");
      setIsPaying(false);
      console.error(error);
      return;
    }

    router.push(`/tasks/${taskId}`);
    router.refresh();
  }

  if (!canPay) {
    return (
      <div className="mt-6 rounded-3xl bg-green-50 p-5 shadow-sm">
        <p className="font-semibold text-green-800">
          Plačilo za to opravilo ni več na voljo.
        </p>

        <p className="mt-2 text-sm leading-6 text-green-700">
          Trenutni status opravila je: {getTaskStatusLabel(taskStatus)}
        </p>

        <LinkBackToTask taskId={taskId} />
      </div>
    );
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

function LinkBackToTask({ taskId }: { taskId: string }) {
  return (
    <a
      href={`/tasks/${taskId}`}
      className="mt-5 block rounded-2xl bg-green-600 px-5 py-4 text-center text-sm font-semibold text-white"
    >
      Nazaj na opravilo
    </a>
  );
}