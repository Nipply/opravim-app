import Link from "next/link";
import { ProviderAdminActions } from "../../components/ProviderAdminActions";
import { supabase } from "../../lib/supabase";

type ProviderProfile = {
  id: string;
  company_name: string;
  business_type: string;
  tax_number: string;
  registration_number: string;
  categories: string;
  service_area: string;
  description: string;
  status: string;
  created_at: string;
};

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

type Offer = {
  id: string;
  task_id: string;
  provider_id: string;
  price: string;
  message: string;
  status: string;
  created_at: string;
};

const taskStatusLabels: Record<string, string> = {
  published: "Odprto",
  assigned: "Izvajalec izbran",
  paid: "Plačano",
  in_progress: "V izvajanju",
  completed: "Označeno kot opravljeno",
  confirmed: "Potrjeno",
  reviewed: "Ocenjeno",
};

const offerStatusLabels: Record<string, string> = {
  pending: "Čaka",
  accepted: "Sprejeta",
  rejected: "Zavrnjena",
};

function countByStatus(items: { status: string }[]) {
  return items.reduce<Record<string, number>>((counts, item) => {
    counts[item.status] = (counts[item.status] || 0) + 1;
    return counts;
  }, {});
}

export default async function AdminPage() {
  const { data: pendingProvidersData, error: providersError } = await supabase
    .from("provider_profiles")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  const { data: tasksData, error: tasksError } = await supabase
    .from("tasks")
    .select("*")
    .order("created_at", { ascending: false });

  const { data: offersData, error: offersError } = await supabase
    .from("offers")
    .select("*")
    .order("created_at", { ascending: false });

  const providers = (pendingProvidersData || []) as ProviderProfile[];
  const tasks = (tasksData || []) as Task[];
  const offers = (offersData || []) as Offer[];

  const taskStatusCounts = countByStatus(tasks);
  const offerStatusCounts = countByStatus(offers);

  const activeTasks = tasks.filter((task) =>
    ["published", "assigned", "paid", "in_progress", "completed", "confirmed"].includes(
      task.status
    )
  );

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link href="/" className="text-sm font-semibold text-blue-600">
          ← Nazaj
        </Link>

        <div className="mt-6">
          <p className="text-sm font-semibold text-purple-600">Admin</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Nadzorna plošča
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-600">
            Pregled izvajalcev, opravil, ponudb in stanja platforme.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3">
          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <p className="text-2xl font-bold text-slate-950">
              {providers.length}
            </p>
            <p className="mt-1 text-sm text-slate-600">Čakajoči izvajalci</p>
          </div>

          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <p className="text-2xl font-bold text-slate-950">{tasks.length}</p>
            <p className="mt-1 text-sm text-slate-600">Vsa opravila</p>
          </div>

          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <p className="text-2xl font-bold text-slate-950">{offers.length}</p>
            <p className="mt-1 text-sm text-slate-600">Vse ponudbe</p>
          </div>

          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <p className="text-2xl font-bold text-slate-950">
              {activeTasks.length}
            </p>
            <p className="mt-1 text-sm text-slate-600">Aktivna opravila</p>
          </div>
        </div>

        {providersError || tasksError || offersError ? (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-700">
            Pri nalaganju admin podatkov je prišlo do napake.
          </div>
        ) : null}

        <div className="mt-8 rounded-3xl bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-purple-600">Statusi</p>

          <h2 className="mt-1 text-xl font-bold text-slate-950">
            Opravila po statusih
          </h2>

          <div className="mt-4 space-y-3">
            {Object.entries(taskStatusLabels).map(([status, label]) => (
              <div
                key={status}
                className="flex items-center justify-between rounded-2xl bg-slate-50 p-3"
              >
                <div>
                  <p className="font-semibold text-slate-950">{label}</p>
                  <p className="text-xs text-slate-500">{status}</p>
                </div>

                <p className="text-lg font-bold text-slate-950">
                  {taskStatusCounts[status] || 0}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 rounded-3xl bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-purple-600">Ponudbe</p>

          <h2 className="mt-1 text-xl font-bold text-slate-950">
            Ponudbe po statusih
          </h2>

          <div className="mt-4 space-y-3">
            {Object.entries(offerStatusLabels).map(([status, label]) => (
              <div
                key={status}
                className="flex items-center justify-between rounded-2xl bg-slate-50 p-3"
              >
                <div>
                  <p className="font-semibold text-slate-950">{label}</p>
                  <p className="text-xs text-slate-500">{status}</p>
                </div>

                <p className="text-lg font-bold text-slate-950">
                  {offerStatusCounts[status] || 0}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-purple-600">
                Preverjanje
              </p>

              <h2 className="mt-1 text-xl font-bold text-slate-950">
                Čakajoči izvajalci
              </h2>
            </div>

            <p className="text-sm font-semibold text-slate-500">
              {providers.length}
            </p>
          </div>

          <div className="mt-4 space-y-4">
            {providers.length === 0 ? (
              <div className="rounded-3xl bg-white p-5 shadow-sm">
                <p className="font-semibold text-slate-950">
                  Ni čakajočih izvajalcev.
                </p>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Ko nekdo pošlje prijavo, se bo prikazal tukaj.
                </p>
              </div>
            ) : (
              providers.map((provider) => (
                <article
                  key={provider.id}
                  className="rounded-3xl bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-bold text-slate-950">
                        {provider.company_name}
                      </h3>

                      <p className="mt-1 text-sm font-semibold text-green-600">
                        {provider.business_type}
                      </p>
                    </div>

                    <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-700">
                      Čaka
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 text-sm text-slate-600">
                    <p>🏷️ {provider.categories}</p>
                    <p>📍 {provider.service_area}</p>
                    <p>🧾 Davčna: {provider.tax_number}</p>
                    <p>🏢 Matična: {provider.registration_number}</p>
                  </div>

                  <div className="mt-4 rounded-2xl bg-slate-50 p-4">
                    <p className="text-sm leading-6 text-slate-700">
                      {provider.description}
                    </p>
                  </div>

                  <ProviderAdminActions providerId={provider.id} />
                </article>
              ))
            )}
          </div>
        </div>

        <div className="mt-8">
          <div>
            <p className="text-sm font-semibold text-purple-600">Opravila</p>

            <h2 className="mt-1 text-xl font-bold text-slate-950">
              Zadnja opravila
            </h2>
          </div>

          <div className="mt-4 space-y-4">
            {tasks.length === 0 ? (
              <div className="rounded-3xl bg-white p-5 shadow-sm">
                <p className="font-semibold text-slate-950">
                  Ni objavljenih opravil.
                </p>
              </div>
            ) : (
              tasks.slice(0, 5).map((task) => (
                <article
                  key={task.id}
                  className="rounded-3xl bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-bold text-slate-950">{task.title}</h3>

                      <p className="mt-1 text-sm text-slate-600">
                        {task.location}
                      </p>
                    </div>

                    <p className="font-bold text-slate-950">{task.budget}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                      {taskStatusLabels[task.status] || task.status}
                    </span>

                    <Link
                      href={`/tasks/${task.id}`}
                      className="text-sm font-semibold text-blue-600"
                    >
                      Preglej
                    </Link>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </section>
    </main>
  );
}