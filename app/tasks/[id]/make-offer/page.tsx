import Link from "next/link";
import { supabase } from "../../../lib/supabase";
import { MakeOfferForm } from "./MakeOfferForm";

type MakeOfferPageProps = {
  params: Promise<{
    id: string;
  }>;
};

type Task = {
  id: string;
  title: string;
  location: string;
  budget: string;
};

type ProviderProfile = {
  id: string;
  company_name: string;
};

export default async function MakeOfferPage({ params }: MakeOfferPageProps) {
  const { id } = await params;

  const { data: taskData, error: taskError } = await supabase
    .from("tasks")
    .select("id, title, location, budget")
    .eq("id", id)
    .single();

  const { data: providerData, error: providerError } = await supabase
    .from("provider_profiles")
    .select("id, company_name")
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  const task = taskData as Task | null;
  const providers = (providerData || []) as ProviderProfile[];

  if (taskError || !task) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-8">
        <section className="mx-auto max-w-md">
          <Link href="/" className="text-sm font-semibold text-blue-600">
            ← Nazaj
          </Link>

          <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-red-600">
              Opravilo ni najdeno
            </p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link href={`/tasks/${task.id}`} className="text-sm font-semibold text-blue-600">
          ← Nazaj na opravilo
        </Link>

        <div className="mt-6">
          <p className="text-sm font-semibold text-green-600">Ponudba</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Oddaj ponudbo
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-600">
            Izberi odobrenega izvajalca in oddaj ponudbo za to opravilo.
          </p>
        </div>

        <div className="mt-6 rounded-3xl bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-slate-500">Opravilo</p>
          <h2 className="mt-1 text-xl font-bold text-slate-950">
            {task.title}
          </h2>
          <p className="mt-2 text-sm text-slate-600">📍 {task.location}</p>
          <p className="mt-1 text-sm font-semibold text-slate-900">
            Budget: {task.budget}
          </p>
        </div>

        {providerError ? (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-700">
            Napaka pri nalaganju izvajalcev.
          </div>
        ) : null}

        <MakeOfferForm taskId={task.id} providers={providers} />
      </section>
    </main>
  );
}