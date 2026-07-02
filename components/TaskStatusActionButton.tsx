"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "../lib/supabase";

type TaskStatusActionButtonProps = {
  taskId: string;
  currentStatus: string;
};

export function TaskStatusActionButton({
  taskId,
  currentStatus,
}: TaskStatusActionButtonProps) {
  const router = useRouter();
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  let buttonText = "";
  let rpcName = "";

  if (currentStatus === "paid") {
    buttonText = "Začni delo";
    rpcName = "start_work_on_accepted_task";
  }

  if (currentStatus === "in_progress") {
    buttonText = "Označi kot opravljeno";
    rpcName = "complete_accepted_task";
  }

  if (currentStatus === "completed") {
    buttonText = "Potrdi opravljeno delo";
    rpcName = "confirm_own_completed_task";
  }

  async function updateStatus() {
    if (!rpcName) {
      return;
    }

    setIsUpdating(true);
    setErrorMessage("");

    const { error } = await supabase.rpc(rpcName, {
      task_id: taskId,
    });

    if (error) {
      setErrorMessage("Statusa ni bilo mogoče posodobiti.");
      setIsUpdating(false);
      console.error(error);
      return;
    }

    router.refresh();
    window.location.reload();
  }

  if (!rpcName) {
    return null;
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
        disabled={isUpdating}
        onClick={updateStatus}
        className="w-full rounded-2xl bg-green-600 px-5 py-4 text-base font-semibold text-white shadow-sm disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {isUpdating ? "Shranjujem..." : buttonText}
      </button>
    </div>
  );
}