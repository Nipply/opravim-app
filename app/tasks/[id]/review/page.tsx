import Link from "next/link";
import { supabase } from "../../../../lib/supabase";
import { ReviewForm } from "./ReviewForm";

type ReviewPageProps = {
  params: Promise<{
    id: string;
  }>;
};

type Task = {
  id: string;
  title: string;
  location: string;
  status: string;
};

type AcceptedOffer = {
  id: string;
  provider_id: string;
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

export default async function ReviewPage({ params }: ReviewPageProps) {
  const { id } = await params;

  const { data: taskData, error: taskError } = await supabase
    .from("tasks")
    .select("id, title, location, status")
    .eq("id", id)
    .single();

  const { data: offerData, error: offerError } = await supabase
    .from("offers")
    .select(
      `
      id,
      provider_id,
      status,
      provider_profiles (
        company_name,
        business_type
      )
    `
    )
    .eq("task_id", id)
    .eq("status", "accepted")
    .single();

  const task = taskData as Task | null;
  const offer = offerData as unknown as AcceptedOffer | null;

  if (taskError || !task) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-8">
        <section className="mx-auto max-w-md">
          <Link href="/" className="text-sm font-semibold text-blue-600">
            ← Nazaj
          </Link>

          <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-red-600">
              Opravilo ni najdeno.
            </p>
          </div>
        </section>
      </main>
    );
  }

  if (task.status !== "confirmed") {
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
              Oceno lahko oddaš šele po potrditvi opravljenega dela.
            </p>
          </div>
        </section>
      </main>
    );
  }

  if (offerError || !offer) {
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
              Izbranega izvajalca ni bilo mogoče najti.
            </p>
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
          <p className="text-sm font-semibold text-blue-600">Ocena</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Oddaj oceno
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-600">
            Oceni izvajalca po zaključenem delu.
          </p>
        </div>

        <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-slate-500">Opravilo</p>

          <h2 className="mt-1 text-xl font-bold text-slate-950">
            {task.title}
          </h2>

          <p className="mt-2 text-sm text-slate-600">📍 {task.location}</p>
        </div>

        <div className="mt-4 rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-slate-500">Izvajalec</p>

          <h2 className="mt-1 text-xl font-bold text-slate-950">
            {provider?.company_name || "Izvajalec"}
          </h2>

          <p className="mt-2 text-sm font-semibold text-green-600">
            {provider?.business_type || "Preverjen izvajalec"}
          </p>
        </div>

        <ReviewForm taskId={task.id} providerId={offer.provider_id} />
      </section>
    </main>
  );
}