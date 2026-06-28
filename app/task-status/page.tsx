import Link from "next/link";

const timeline = [
  {
    title: "Opravilo objavljeno",
    description: "Stranka je objavila opravilo.",
    status: "done",
  },
  {
    title: "Izvajalec izbran",
    description: "Izbran je bil izvajalec VrtKO s.p.",
    status: "done",
  },
  {
    title: "Plačilo zavarovano",
    description: "Plačilo je varno zadržano do potrditve.",
    status: "done",
  },
  {
    title: "Delo v teku",
    description: "Izvajalec bo opravil delo po dogovoru.",
    status: "active",
  },
  {
    title: "Potrditev zaključka",
    description: "Stranka potrdi, ko je delo uspešno opravljeno.",
    status: "pending",
  },
];

export default function TaskStatusPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link href="/payment" className="text-sm font-semibold text-blue-600">
          ← Nazaj na plačilo
        </Link>

        <div className="mt-6">
          <p className="text-sm font-semibold text-green-600">
            Plačilo uspešno
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Status opravila
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-600">
            Tukaj lahko spremljaš, v kateri fazi je opravilo.
          </p>
        </div>

        <div className="mt-8 rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-950">
                Košnja trave
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Izvajalec: VrtKO s.p.
              </p>
            </div>

            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              V teku
            </span>
          </div>

          <div className="mt-6 rounded-2xl bg-green-50 p-4">
            <p className="text-sm font-semibold text-green-700">
              Plačilo je zavarovano
            </p>
            <p className="mt-1 text-sm leading-6 text-green-700">
              Izvajalec prejme plačilo šele po potrditvi opravljenega dela.
            </p>
          </div>

          <div className="mt-8 space-y-5">
            {timeline.map((item, index) => (
              <div key={item.title} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div
                    className={[
                      "flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold",
                      item.status === "done"
                        ? "bg-green-600 text-white"
                        : item.status === "active"
                          ? "bg-blue-600 text-white"
                          : "bg-slate-200 text-slate-500",
                    ].join(" ")}
                  >
                    {item.status === "done" ? "✓" : index + 1}
                  </div>

                  {index < timeline.length - 1 ? (
                    <div className="mt-2 h-10 w-px bg-slate-200" />
                  ) : null}
                </div>

                <div>
                  <h3 className="font-semibold text-slate-950">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/review"
            className="mt-8 block w-full rounded-2xl bg-blue-600 px-5 py-4 text-center text-base font-semibold text-white shadow-sm"
          >
            Potrdi opravljeno delo
          </Link>
        </div>
      </section>
    </main>
  );
}