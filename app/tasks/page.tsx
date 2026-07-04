"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";
import { formatEuroPrice } from "../lib/formatters";


type Task = {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  budget: string;
  status: string;
  created_at: string;
  customer_id: string | null;
  preferred_time: string | null;
};

const categories = [
  "Košnja / vrtna opravila",
  "Selitve / fizična pomoč",
  "Montaža pohištva",
  "Odvoz kosovnih stvari",
  "Čiščenje",
  "Ostalo",
];

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [offeredTaskIds, setOfferedTaskIds] = useState<string[]>([]);
  const [selectedLocation, setSelectedLocation] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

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

      if (profileData.role !== "provider" && profileData.role !== "admin") {
        setErrorMessage(
          "Odprta opravila lahko vidijo samo izvajalci in admin."
        );
        setIsLoading(false);
        return;
      }

      let tasksQuery = supabase
        .from("tasks")
        .select("*")
        .eq("status", "published")
        .order("created_at", { ascending: false });

      if (profileData.role === "provider") {
        tasksQuery = tasksQuery.neq("customer_id", userData.user.id);
      }

      const { data, error } = await tasksQuery;

      if (error) {
        setErrorMessage("Napaka pri nalaganju odprtih opravil.");
        console.error(error);
        setIsLoading(false);
        return;
      }

      setTasks((data || []) as Task[]);

      if (profileData.role === "provider") {
        const { data: providerData, error: providerError } = await supabase
          .from("provider_profiles")
          .select("id")
          .eq("user_id", userData.user.id)
          .eq("status", "approved")
          .single();

        if (!providerError && providerData) {
          const { data: offersData, error: offersError } = await supabase
            .from("offers")
            .select("task_id")
            .eq("provider_id", providerData.id);

          if (offersError) {
            console.error(offersError);
          } else {
            setOfferedTaskIds((offersData || []).map((offer) => offer.task_id));
          }
        }
      }

      setIsLoading(false);
    }

    loadTasks();
  }, []);

  const locationOptions = useMemo(() => {
    return Array.from(new Set(tasks.map((task) => task.location)))
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesLocation =
        !selectedLocation || task.location === selectedLocation;

      const matchesCategory =
        !selectedCategory || task.category.includes(selectedCategory);

      return matchesLocation && matchesCategory;
    });
  }, [tasks, selectedLocation, selectedCategory]);

  function clearFilters() {
    setSelectedLocation("");
    setSelectedCategory("");
  }

  const hasActiveFilters = Boolean(selectedLocation || selectedCategory);

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link href="/" className="text-sm font-semibold text-blue-600">
          ← Nazaj
        </Link>

        <div className="mt-6">
          <p className="text-sm font-semibold text-blue-600">Opravila</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Odprta opravila
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-600">
            Tukaj izvajalci vidijo opravila, ki so še odprta za ponudbe.
          </p>
        </div>

        {!isLoggedIn && !isLoading ? (
          <div className="mt-6 rounded-3xl bg-white p-5 shadow-sm">
            <p className="font-semibold text-slate-950">
              Za ogled odprtih opravil se moraš prijaviti.
            </p>

            <Link
              href="/login"
              className="mt-5 block rounded-2xl bg-blue-600 px-5 py-4 text-center text-sm font-semibold text-white"
            >
              Prijava / registracija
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

        {isLoggedIn &&
        !isLoading &&
        (userRole === "provider" || userRole === "admin") ? (
          <div className="mt-8">
            {tasks.length > 0 ? (
              <div className="mb-5 rounded-3xl bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">
                      Filtri
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Prikazano: {filteredTasks.length} / {tasks.length}
                    </p>
                  </div>

                  {hasActiveFilters ? (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="text-sm font-semibold text-blue-600"
                    >
                      Počisti
                    </button>
                  ) : null}
                </div>

                <div className="mt-4 space-y-4">
                  <div>
                    <label
                      htmlFor="locationFilter"
                      className="text-sm font-semibold text-slate-900"
                    >
                      Mesto
                    </label>

                    <select
                      id="locationFilter"
                      value={selectedLocation}
                      onChange={(event) =>
                        setSelectedLocation(event.target.value)
                      }
                      className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
                    >
                      <option value="">Vsa mesta</option>

                      {locationOptions.map((location) => (
                        <option key={location} value={location}>
                          {location}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="categoryFilter"
                      className="text-sm font-semibold text-slate-900"
                    >
                      Kategorija
                    </label>

                    <select
                      id="categoryFilter"
                      value={selectedCategory}
                      onChange={(event) =>
                        setSelectedCategory(event.target.value)
                      }
                      className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
                    >
                      <option value="">Vse kategorije</option>

                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="space-y-4">
              {tasks.length === 0 ? (
                <div className="rounded-3xl bg-white p-5 shadow-sm">
                  <p className="font-semibold text-slate-950">
                    Trenutno ni odprtih opravil.
                  </p>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Ko stranka objavi novo opravilo, se bo prikazalo tukaj.
                  </p>
                </div>
              ) : filteredTasks.length === 0 ? (
                <div className="rounded-3xl bg-white p-5 shadow-sm">
                  <p className="font-semibold text-slate-950">
                    Ni opravil za izbrane filtre.
                  </p>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Poskusi drugo mesto ali drugo kategorijo.
                  </p>

                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-5 w-full rounded-2xl bg-blue-600 px-5 py-4 text-sm font-semibold text-white"
                  >
                    Počisti filtre
                  </button>
                </div>
              ) : (
                filteredTasks.map((task) => {
                  const hasOffered = offeredTaskIds.includes(task.id);

                  return (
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
                            📍 {task.location}
                          </p>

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
                        <div className="flex flex-wrap gap-2">
                          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                            Odprto
                          </span>

                          {hasOffered ? (
                            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                              Ponudba oddana
                            </span>
                          ) : null}
                        </div>

                        <Link
                          href={`/tasks/${task.id}`}
                          className="rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white"
                        >
                          Preglej
                        </Link>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}