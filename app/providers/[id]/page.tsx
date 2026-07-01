import Link from "next/link";
import { supabase } from "../../../lib/supabase";

type ProviderPageProps = {
  params: Promise<{
    id: string;
  }>;
};

type Review = {
  id: string;
  rating: number;
  comment: string;
  created_at: string;
};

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
  reviews: Review[] | null;
};

function getAverageRating(reviews: Review[] | null) {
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

function formatDate(date: string) {
  return new Intl.DateTimeFormat("sl-SI", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(date));
}

function renderStars(rating: number) {
  return "★".repeat(rating) + "☆".repeat(5 - rating);
}

export default async function ProviderPage({ params }: ProviderPageProps) {
  const { id } = await params;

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
        id,
        rating,
        comment,
        created_at
      )
    `
    )
    .eq("id", id)
    .eq("status", "approved")
    .single();

  const provider = data as ProviderProfile | null;

  if (error || !provider) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-8">
        <section className="mx-auto max-w-md">
          <Link
            href="/providers"
            className="text-sm font-semibold text-blue-600"
          >
            ← Nazaj na izvajalce
          </Link>

          <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-red-600">
              Izvajalec ni najden
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              Tega profila ni mogoče prikazati.
            </h1>

            <p className="mt-4 text-base leading-7 text-slate-600">
              Profil ne obstaja, ni odobren ali pa je bil odstranjen.
            </p>
          </div>
        </section>
      </main>
    );
  }

  const reviews = provider.reviews || [];
  const averageRating = getAverageRating(reviews);

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link href="/providers" className="text-sm font-semibold text-blue-600">
          ← Nazaj na izvajalce
        </Link>

        <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-green-600">
                Preverjen izvajalec
              </p>

              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
                {provider.company_name}
              </h1>

              <p className="mt-2 text-base font-semibold text-slate-700">
                {provider.business_type}
              </p>
            </div>

            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
              Odobren
            </span>
          </div>

          <div className="mt-6 rounded-2xl bg-yellow-50 p-4">
            <p className="text-sm font-semibold text-yellow-800">
              ⭐ {formatRating(averageRating)}
            </p>

            <p className="mt-1 text-xs font-medium text-yellow-700">
              {reviews.length === 0
                ? "Ta izvajalec še nima ocen."
                : `${reviews.length} ${
                    reviews.length === 1 ? "ocena" : "ocen"
                  }`}
            </p>
          </div>

          <div className="mt-6 space-y-3 text-sm text-slate-600">
            <p>🏷️ {provider.categories}</p>
            <p>📍 {provider.service_area}</p>
            <p>🧾 Davčna: {provider.tax_number}</p>
            <p>🏢 Matična: {provider.registration_number}</p>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-6">
            <h2 className="font-semibold text-slate-950">Opis izvajalca</h2>

            <p className="mt-2 leading-7 text-slate-600">
              {provider.description}
            </p>
          </div>
        </div>

        <div className="mt-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-blue-600">Ocene</p>

              <h2 className="mt-1 text-xl font-bold text-slate-950">
                Mnenja strank
              </h2>
            </div>

            <p className="text-sm font-semibold text-slate-500">
              {reviews.length}
            </p>
          </div>

          <div className="mt-4 space-y-4">
            {reviews.length === 0 ? (
              <div className="rounded-3xl bg-white p-5 shadow-sm">
                <p className="font-semibold text-slate-950">
                  Ta izvajalec še nima ocen.
                </p>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Ocene se bodo prikazale po zaključenih opravilih.
                </p>
              </div>
            ) : (
              reviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-3xl bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-lg font-bold text-yellow-600">
                        {renderStars(review.rating)}
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-950">
                        Ocena {review.rating}/5
                      </p>
                    </div>

                    <p className="text-xs font-medium text-slate-500">
                      {formatDate(review.created_at)}
                    </p>
                  </div>

                  <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                    {review.comment}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>
    </main>
  );
}