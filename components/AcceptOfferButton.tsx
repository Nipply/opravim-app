"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "../lib/supabase";

type AcceptOfferButtonProps = {
  offerId: string;
  taskId: string;
  status: string;
  taskStatus: string;
};

export function AcceptOfferButton({
  offerId,
  taskId,
  status,
  taskStatus,
}: AcceptOfferButtonProps) {
  const router = useRouter();
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const isAccepted = status === "accepted";
  const isRejected = status === "rejected";
  const taskAlreadyAssigned = taskStatus === "assigned";

  async function acceptOffer() {
    setIsUpdating(true);
    setErrorMessage("");

    const { error: rejectOtherOffersError } = await supabase
      .from("offers")
      .update({ status: "rejected" })
      .eq("task_id", taskId);

    if (rejectOtherOffersError) {
      setErrorMessage("Drugih ponudb ni bilo mogoče zavrniti.");
      setIsUpdating(false);
      console.error(rejectOtherOffersError);
      return;
    }

    const { error: acceptOfferError } = await supabase
      .from("offers")
      .update({ status: "accepted" })
      .eq("id", offerId);

    if (acceptOfferError) {
      setErrorMessage("Ponudbe ni bilo mogoče izbrati.");
      setIsUpdating(false);
      console.error(acceptOfferError);
      return;
    }

    const { error: taskError } = await supabase
      .from("tasks")
      .update({ status: "assigned" })
      .eq("id", taskId);

    if (taskError) {
      setErrorMessage("Opravila ni bilo mogoče posodobiti.");
      setIsUpdating(false);
      console.error(taskError);
      return;
    }

    router.refresh();
  }

  let buttonText = "Izberi ponudbo";

  if (isAccepted) {
    buttonText = "Izbrano";
  } else if (isRejected) {
    buttonText = "Zavrnjeno";
  } else if (taskAlreadyAssigned) {
    buttonText = "Ni več na voljo";
  } else if (isUpdating) {
    buttonText = "Izbiram...";
  }

  return (
    <div>
      {errorMessage ? (
        <div className="mb-3 rounded-2xl bg-red-50 p-3 text-sm font-medium text-red-700">
          {errorMessage}
        </div>
      ) : null}

      <button
        type="button"
        disabled={isUpdating || isAccepted || isRejected || taskAlreadyAssigned}
        onClick={acceptOffer}
        className="rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {buttonText}
      </button>
    </div>
  );
}