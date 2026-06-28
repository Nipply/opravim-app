import Link from "next/link";

const stats = [
  {
    label: "Čakajoči izvajalci",
    value: "4",
  },
  {
    label: "Objavljena opravila",
    value: "12",
  },
  {
    label: "Oddane ponudbe",
    value: "28",
  },
  {
    label: "Spori",
    value: "1",
  },
];

const pendingProviders = [
  {
    id: 1,
    name: "VrtKO s.p.",
    type: "s.p.",
    category: "Košnja / vrtna opravila",
    location: "Ljubljana + 20 km",
  },
  {
    id: 2,
    name: "Selitve Marko",
    type: "popoldanski s.p.",
    category: "Selitve / fizična pomoč",
    location: "Ljubljana, Domžale, Kamnik",
  },
  {
    id: 3,
    name: "Čisto & Svetlo d.o.o.",
    type: "d.o.o.",
    category: "Čiščenje",
    location: "Ljubljana",
  },
];

const recentTasks = [
  {
    id: 1,
    title: "Košnja trave",
    customer: "Stranka #1024",
    budget: "80–120 €",
    status: "Objavljeno",
  },
  {
    id: 2,
    title: "Pomoč pri selitvi",
    customer: "Stranka #1025",
    budget: "100–180 €",
    status: "Prejema ponudbe",
  },
  {
    id: 3,
    title: "Montaža omare",
    customer: "Stranka #1026",
    budget: "60–90 €",
    status: "Objavljeno",
  },
];

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link href="/" className="text-sm font-semibold text-blue-600">
          ← Nazaj
        </Link>

        <div className="mt-6">
          <p className="text-sm font-semibold text-blue-600">Admin</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Nadzorna plošča
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-600">
            Pregled izvajalcev, opravil, ponudb in težav na platformi.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-3xl bg-white p-4 shadow-sm">
              <p className="text-2xl font-bold text-slate-950">{stat.value}</p>
              <p className="mt-1 text-sm text-slate-600">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-blue-600">
                Preverjanje
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-950">
                Čakajoči izvajalci
              </h2>
            </div>

            <p className="text-sm font-semibold text-slate-500">
              {pendingProviders.length}
            </p>
          </div>

          <div className="mt-4 space-y-4">
            {pendingProviders.map((provider) => (
              <article
                key={provider.id}
                className="rounded-3xl bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-slate-950">
                      {provider.name}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-green-600">
                      {provider.type}
                    </p>
                  </div>

                  <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-700">
                    Čaka
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-sm text-slate-600">
                  <p>🏷️ {provider.category}</p>
                  <p>📍 {provider.location}</p>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <button className="rounded-2xl bg-green-600 px-4 py-3 text-sm font-semibold text-white">
                    Odobri
                  </button>

                  <button className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900">
                    Zavrni
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <div>
            <p className="text-sm font-semibold text-blue-600">Opravila</p>
            <h2 className="mt-1 text-xl font-bold text-slate-950">
              Zadnja objavljena opravila
            </h2>
          </div>

          <div className="mt-4 space-y-4">
            {recentTasks.map((task) => (
              <article
                key={task.id}
                className="rounded-3xl bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-slate-950">{task.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {task.customer}
                    </p>
                  </div>

                  <p className="font-bold text-slate-950">{task.budget}</p>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {task.status}
                  </span>

                  <button className="text-sm font-semibold text-blue-600">
                    Preglej
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}