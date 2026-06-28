import Link from "next/link";

const offers = [
  {
    id: 1,
    name: "VrtKO",
    badge: "Preverjen s.p.",
    rating: "4.9",
    jobs: "128 opravil",
    distance: "0,8 km",
    price: "90 €",
    note: "Lahko pridem jutri dopoldne. Imam svojo kosilnico.",
  },
  {
    id: 2,
    name: "Zeleni Vrt",
    badge: "Preverjen izvajalec",
    rating: "4.8",
    jobs: "76 opravil",
    distance: "1,4 km",
    price: "100 €",
    note: "Cena vključuje košnjo in odvoz pokošene trave.",
  },
  {
    id: 3,
    name: "Mojster Marko",
    badge: "Hiter odziv",
    rating: "4.7",
    jobs: "43 opravil",
    distance: "2,1 km",
    price: "85 €",
    note: "Lahko uredim še ta teden. Plačilo varno prek platforme.",
  },
];

export default function OffersPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link href="/task-preview" className="text-sm font-semibold text-blue-600">
          ← Nazaj na opravilo
        </Link>

        <div className="mt-6">
          <p className="text-sm font-semibold text-blue-600">3 ponudbe</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Ponudbe izvajalcev
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-600">
            Primerjaj ceno, oceno in opis ponudbe ter izberi izvajalca.
          </p>
        </div>

        <div className="mt-8 space-y-4">
          {offers.map((offer) => (
            <article
              key={offer.id}
              className="rounded-3xl bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-950">
                    {offer.name}
                  </h2>

                  <p className="mt-1 text-sm font-semibold text-green-600">
                    {offer.badge}
                  </p>
                </div>

                <p className="text-xl font-bold text-slate-950">
                  {offer.price}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-slate-600">
                <span className="rounded-full bg-slate-100 px-3 py-1">
                  ⭐ {offer.rating}
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1">
                  {offer.jobs}
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1">
                  📍 {offer.distance}
                </span>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-600">
                {offer.note}
              </p>

              <Link
                href="/payment"
                className="mt-5 block w-full rounded-2xl bg-blue-600 px-5 py-3 text-center text-sm font-semibold text-white shadow-sm"
              >
                Izberi izvajalca
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}