import Link from "next/link";
import { supabase } from "../../../lib/supabase";

type ProviderPageProps = {
  params: Promise<{
    id: string;
  }>;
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
};

export default async function ProviderPage({ params }: ProviderPageProps) {
  const { id } = await params;

  const { data, error } = await supabase
    .from("provider_profiles")
    .select("*")
    .eq("id", id)
    .single();

  const provider = data as ProviderProfile | null;

  if (error || !provider) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-8">
        <section className="mx-auto max-w-md">
          <Link href="/providers" className="text-sm font-semibold text-blue-600">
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
              Profil ne obstaja ali pa je bil odstranjen.
            </p>
          </div>
        </section>
      </main>
    );
  }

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
              {provider.status}
            </span>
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

          <div className="mt-6 rounded-2xl bg-blue-50 p-4">
            <p className="text-sm font-semibold text-blue-700">
              Interni ID izvajalca
            </p>

            <p className="mt-1 break-all text-sm leading-6 text-blue-700">
              {provider.id}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}