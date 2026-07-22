"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { formatEuroPrice } from "../../../lib/formatters";
import { getTaskStatusLabel } from "../../../lib/statusLabels";

type Task = {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  budget: string;
  status: string;
  created_at: string;
  preferred_time: string | null;
};

const taskGroups = [
  {
    title: "Odprto",
    description: "Opravila, kjer še zbiraš ponudbe.",
    statuses: ["published"],
    emptyMessage: "Trenutno nimaš odprtih opravil.",
    showCreateButton: true,
  },
  {
    title: "Čaka plačilo",
    description: "Izvajalec je izbran, naslednji korak je plačilo.",
    statuses: ["assigned"],
    emptyMessage: "Trenutno nobeno opravilo ne čaka na plačilo.",
    showCreateButton: false,
  },
  {
    title: "V teku",
    description: "Opravila, ki so plačana ali se izvajajo.",
    statuses: ["paid", "in_progress"],
    emptyMessage: "Trenutno nimaš opravil v teku.",
    showCreateButton: false,
  },
  {
    title: "Čaka tvojo potrditev",
    description: "Izvajalec je označil delo kot opravljeno.",
    statuses: ["completed"],
    emptyMessage: "Trenutno nobeno opravilo ne čaka na tvojo potrditev.",
    showCreateButton: false,
  },
  {
    title: "Čaka oceno",
    description: "Delo je potrjeno, zdaj lahko oddaš oceno.",
    statuses: ["confirmed"],
    emptyMessage: "Trenutno nobeno opravilo ne čaka na oceno.",
    showCreateButton: false,
  },
  {
    title: "Zaključeno",
    description: "Opravljena in ocenjena opravila.",
    statuses: ["reviewed"],
    emptyMessage: "Zaključenih opravil še ni.",
    showCreateButton: false,
  },
  {
    title: "Preklicano",
    description: "Opravila, ki si jih preklical.",
    statuses: ["cancelled"],
    emptyMessage: "Preklicanih opravil še ni.",
    showCreateButton: false,
  },
];

function TaskCard({ task }: { task: Task }) {
  return (
    <article className="rounded-3xl bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-950">{task.title}</h3>

          <p className="mt-1 text-sm text-slate-600">📍 {task.location}</p>

          <p className="mt-2 text-sm text-slate-600">
            📅 {task.preferred_time || "Termin po dogovoru"}
          </p>
        </div>

        <p className="font-bold text-slate-950">
          {formatEuroPrice(task.budget)}
        </p>
      </div>

      <div className="mt-4 space-y-2 text-sm text-slate-600">
        <p>🏷️ {task.category}</p>
        <p className="line-clamp-2">{task.description}</p>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {getTaskStatusLabel(task.status)}
        </span>

        <Link
          href={`/tasks/${task.id}`}
          className="rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white"
        >
          Preglej
        </Link>
      </div>
    </article>
  );
}

function EmptyGroupState({
  message,
  showCreateButton,
}: {
  message: string;
  showCreateButton: boolean;
}) {
  return (
    <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-5">
      <p className="text-sm font-medium text-slate-500">{message}</p>

      {showCreateButton ? (
        <Link
          href="/post-task"
          className="mt-4 block rounded-2xl bg-blue-600 px-5 py-3 text-center text-sm font-semibold text-white"
        >
          Objavi novo opravilo
        </Link>
      ) : null}
    </div>
  );
}

export default function CustomerTasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    async function loadTasks() {
      setIsLoading(true);
      setErrorMessage("");

      const { data: userData } = await supabase.auth.getUser();

      if (!userData.user) {
        setIsLoggedIn(false);
        setIsLoading(false);
        return;
      }

      setIsLoggedIn(true);

      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", userData.user.id)
        .single();

      if (profileError || !profileData) {
        setErrorMessage("Tvoj profil ni bil najden.");
        setIsLoading(false);
        return;
      }

      setUserRole(profileData.role);

      if (profileData.role !== "customer") {
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .eq("customer_id", userData.user.id)
        .order("created_at", { ascending: false });

      if (error) {
        setErrorMessage("Napaka pri nalaganju tvojih opravil.");
        console.error(error);
        setIsLoading(false);
        return;
      }

      setTasks((data || []) as Task[]);
      setIsLoading(false);
    }

    loadTasks();
  }, []);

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
            Tukaj vidiš svoja opravila razdeljena po trenutnem stanju.
          </p>
        </div>

        {!isLoggedIn && !isLoading ? (
          <div className="mt-6 rounded-3xl bg-white p-5 shadow-sm">
            <p className="font-semibold text-slate-950">
              Za ogled svojih opravil se moraš prijaviti.
            </p>

            <Link
              href="/login"
              className="mt-5 block rounded-2xl bg-blue-600 px-5 py-4 text-center text-sm font-semibold text-white"
            >
              Prijava / registracija
            </Link>
          </div>
        ) : null}

        {isLoggedIn && userRole && userRole !== "customer" && !isLoading ? (
          <div className="mt-6 rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-red-600">
              Dostop zavrnjen
            </p>

            <h2 className="mt-2 text-2xl font-bold text-slate-950">
              Ta pogled je namenjen strankam.
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Prijavljen si z drugo vlogo, zato ne moreš dostopati do strani
              “Moja opravila”.
            </p>

            <Link
              href="/"
              className="mt-5 block rounded-2xl bg-blue-600 px-5 py-4 text-center text-sm font-semibold text-white"
            >
              Nazaj na moj pogled
            </Link>
          </div>
        ) : null}

        {isLoading ? (
          <div className="mt-6 rounded-3xl bg-white p-5 shadow-sm">
            <p className="font-semibold text-slate-950">Nalagam opravila...</p>
          </div>
        ) : null}

        {errorMessage ? (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-700">
            {errorMessage}
          </div>
        ) : null}

        {isLoggedIn && userRole === "customer" && !isLoading ? (
          <div className="mt-8">
            {tasks.length === 0 ? (
              <div className="rounded-3xl bg-white p-5 shadow-sm">
                <p className="text-sm font-semibold text-blue-600">
                  Prvo opravilo
                </p>

                <h2 className="mt-1 text-2xl font-bold text-slate-950">
                  Nimaš še nobenega opravila.
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-600">
                  Objavi prvo opravilo, dodaj lokacijo, budget in termin.
                  Izvajalci ti bodo lahko poslali ponudbe.
                </p>

                <Link
                  href="/post-task"
                  className="mt-5 block rounded-2xl bg-blue-600 px-5 py-4 text-center text-sm font-semibold text-white"
                >
                  Objavi prvo opravilo
                </Link>
              </div>
            ) : (
              <div className="space-y-8">
                {taskGroups.map((group) => {
                  const groupTasks = tasks.filter((task) =>
                    group.statuses.includes(task.status)
                  );

                  return (
                    <section key={group.title}>
                      <div className="mb-3 flex items-end justify-between gap-4">
                        <div>
                          <h2 className="text-xl font-bold text-slate-950">
                            {group.title}
                          </h2>

                          <p className="mt-1 text-sm leading-6 text-slate-600">
                            {group.description}
                          </p>
                        </div>

                        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600 shadow-sm">
                          {groupTasks.length}
                        </span>
                      </div>

                      {groupTasks.length === 0 ? (
                        <EmptyGroupState
                          message={group.emptyMessage}
                          showCreateButton={group.showCreateButton}
                        />
                      ) : (
                        <div className="space-y-4">
                          {groupTasks.map((task) => (
                            <TaskCard key={task.id} task={task} />
                          ))}
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            )}
          </div>
        ) : null}
      </section>
    </main>
  );
}