import Link from "next/link";
import { supabase } from "../../../lib/supabase";

type TaskPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function TaskPage({ params }: TaskPageProps) {
  const { id } = await params;

  const { data: task, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !task) {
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

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              Nekaj je šlo narobe.
            </h1>

            <p className="mt-4 text-base leading-7 text-slate-600">
              Tega opravila nismo mogli najti v bazi.
            </p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link href="/post-task" className="text-sm font-semibold text-blue-600">
          ← Nazaj na objavo
        </Link>

        <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-green-600">Objavljeno</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            {task.title}
          </h1>

          <p className="mt-3 text-lg font-semibold text-slate-900">
            {task.budget}
          </p>

          <div className="mt-5 space-y-3 text-sm text-slate-600">
            <p>📍 {task.location}</p>
            <p>📅 Termin po dogovoru</p>
            <p>🏷️ {task.category}</p>
            <p>📌 Status: {task.status}</p>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-6">
            <h2 className="font-semibold text-slate-950">Opis opravila</h2>
            <p className="mt-2 leading-7 text-slate-600">
              {task.description}
            </p>
          </div>

          <div className="mt-6 rounded-2xl bg-blue-50 p-4">
            <p className="text-sm font-semibold text-blue-700">
              Shranjeno v Supabase
            </p>
            <p className="mt-1 break-all text-sm leading-6 text-blue-700">
              ID opravila: {task.id}
            </p>
          </div>

          <div className="mt-6 space-y-3">
  <Link
    href={`/tasks/${task.id}/make-offer`}
    className="block w-full rounded-2xl bg-green-600 px-5 py-4 text-center text-base font-semibold text-white shadow-sm"
  >
    Oddaj ponudbo
  </Link>

  <Link
    href="/offers"
    className="block w-full rounded-2xl bg-blue-600 px-5 py-4 text-center text-base font-semibold text-white shadow-sm"
  >
    Poglej ponudbe
  </Link>
</div>
        </div>
      </section>
    </main>
  );
}