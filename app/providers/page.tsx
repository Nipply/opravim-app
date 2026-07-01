import Link from "next/link";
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
  reviews:
    | {
        rating: number;
      }[]
    | null;
};

function getAverageRating(reviews: { rating: number }[] | null) {
  if (!reviews || reviews.length === 0) {
    return null;
  }

  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return total / reviews.length;
}

function formatRating(rating: number | null) {
  if (rating === null) {
    return "Brez ocen";
  }

  return rating.toFixed(1);
}

export default async function ProvidersPage() {
  const { data, error } = await supabase
    .from("provider_profiles")
    .select(
      `
      id,
      company_name,
      business_type,
      tax_number,
      registration_number,
      categories,
      service_area,
      description,
      status,
      created_at,
      reviews (
        rating
      )
    `
    )
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  const providers = (data || []) as ProviderProfile[];

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link href="/" className="text-sm font-semibold text-blue-600">
          ← Nazaj
        </Link>

        <div className="mt-6">
          <p className="text-sm font-semibold text-blue-600">Izvajalci</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Odobreni izvajalci
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-600">
            Seznam preverjenih izvajalcev z ocenami strank.
          </p>
        </div>

        {error ? (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-700">
            Napaka pri nalaganju izvajalcev.
          </div>
        ) : null}

        <div className="mt-8 space-y-4">
          {providers.length === 0 ? (
            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <p className="font-semibold text-slate-950">
                Trenutno ni odobrenih izvajalcev.
              </p>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Ko admin odobri prijavo izvajalca, se bo izvajalec prikazal
                tukaj.
              </p>

              <Link
                href="/provider"
                className="mt-5 block rounded-2xl bg-blue-600 px-5 py-4 text-center text-sm font-semibold text-white"
              >
                Pošlji prijavo izvajalca
              </Link>
            </div>
          ) : (
            providers.map((provider) => {
              const averageRating = getAverageRating(provider.reviews);
              const reviewCount = provider.reviews?.length || 0;

              return (
                <article
                  key={provider.id}
                  className="rounded-3xl bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-bold text-slate-950">
                        {provider.company_name}
                      </h2>

                      <p className="mt-1 text-sm font-semibold text-green-600">
                        {provider.business_type}
                      </p>
                    </div>

                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                      Odobren
                    </span>
                  </div>

                  <div className="mt-4 rounded-2xl bg-yellow-50 p-4">
                    <p className="text-sm font-semibold text-yellow-800">
                      ⭐ {formatRating(averageRating)}
                    </p>

                    <p className="mt-1 text-xs font-medium text-yellow-700">
                      {reviewCount === 0
                        ? "Ta izvajalec še nima ocen."
                        : `${reviewCount} ${
                            reviewCount === 1 ? "ocena" : "ocen"
                          }`}
                    </p>
                  </div>

                  <div className="mt-4 space-y-2 text-sm text-slate-600">
                    <p>🏷️ {provider.categories}</p>
                    <p>📍 {provider.service_area}</p>
                  </div>

                  <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                    {provider.description}
                  </p>

                  <Link
                    href={`/providers/${provider.id}`}
                    className="mt-5 block rounded-2xl border border-slate-200 bg-white px-5 py-4 text-center text-sm font-semibold text-slate-900"
                  >
                    Poglej profil
                  </Link>
                </article>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
}