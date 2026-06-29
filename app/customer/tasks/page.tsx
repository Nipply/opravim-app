import Link from "next/link";
import { supabase } from "../../../lib/supabase";

type Task = {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  budget: string;
  status: string;
  created_at: string;
};

const statusLabels: Record<string, string> = {
  published: "Odprto",
  assigned: "Izvajalec izbran",
  paid: "Plačano",
  in_progress: "V izvajanju",
  completed: "Označeno kot opravljeno",
  confirmed: "Potrjeno",
  reviewed: "Ocenjeno",
};

export default async function CustomerTasksPage() {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .order("created_at", { ascending: false });

  const tasks = (data || []) as Task[];

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link href="/" className="text-sm font-semibold text-blue-600">
          ← Nazaj
        </Link>

        <div className="mt-6">
          <p className="text-sm font-semibold text-blue-600">Stranka</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Moja opravila
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-600">
            Demo pregled vseh opravil. Kasneje bo tukaj stranka videla samo
            svoja opravila.
          </p>
        </div>

        {error ? (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-700">
            Napaka pri nalaganju opravil.
          </div>
        ) : null}

        <div className="mt-8 space-y-4">
          {tasks.length === 0 ? (
            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <p className="font-semibold text-slate-950">
                Nimaš še nobenega opravila.
              </p>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Objavi prvo opravilo in prikazalo se bo tukaj.
              </p>

              <Link
                href="/post-task"
                className="mt-5 block rounded-2xl bg-blue-600 px-5 py-4 text-center text-sm font-semibold text-white"
              >
                Objavi opravilo
              </Link>
            </div>
          ) : (
            tasks.map((task) => (
              <article
                key={task.id}
                className="rounded-3xl bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-950">
                      {task.title}
                    </h2>

                    <p className="mt-1 text-sm text-slate-600">
                      {task.location}
                    </p>
                  </div>

                  <p className="font-bold text-slate-950">{task.budget}</p>
                </div>

                <div className="mt-4 space-y-2 text-sm text-slate-600">
                  <p>🏷️ {task.category}</p>
                  <p className="line-clamp-2">{task.description}</p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {statusLabels[task.status] || task.status}
                  </span>

                  <Link
                    href={`/tasks/${task.id}`}
                    className="rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white"
                  >
                    Preglej
                  </Link>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </main>
  );
}