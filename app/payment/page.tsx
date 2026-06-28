import Link from "next/link";

export default function PaymentPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <section className="mx-auto max-w-md">
        <Link href="/offers" className="text-sm font-semibold text-blue-600">
          ← Nazaj na ponudbe
        </Link>

        <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-3xl">
            🛡️
          </div>

          <div className="mt-6 text-center">
            <p className="text-sm font-semibold text-blue-600">
              Varno plačilo
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              Plačilo zadržano do potrditve
            </h1>

            <p className="mt-4 text-base leading-7 text-slate-600">
              Stranka plača zdaj, izvajalec pa prejme plačilo šele, ko je delo
              označeno kot opravljeno in potrjeno.
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex justify-between gap-4 text-sm">
              <span className="text-slate-600">Izbran izvajalec</span>
              <span className="font-semibold text-slate-950">VrtKO s.p.</span>
            </div>

            <div className="mt-3 flex justify-between gap-4 text-sm">
              <span className="text-slate-600">Dogovorjena cena</span>
              <span className="font-semibold text-slate-950">90,00 €</span>
            </div>

            <div className="mt-3 flex justify-between gap-4 text-sm">
              <span className="text-slate-600">Platform fee</span>
              <span className="font-semibold text-slate-950">10,00 €</span>
            </div>

            <div className="mt-4 border-t border-slate-200 pt-4">
              <div className="flex justify-between gap-4">
                <span className="font-bold text-slate-950">Skupaj</span>
                <span className="text-xl font-bold text-slate-950">
                  100,00 €
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-green-50 p-4">
            <p className="text-sm font-semibold text-green-700">
              Kako deluje?
            </p>
            <p className="mt-2 text-sm leading-6 text-green-700">
              V pravi verziji bo tukaj Stripe Connect ali drug marketplace
              payment provider. Denar ne bo šel direktno na naš TRR.
            </p>
          </div>

          <Link
            href="/task-status"
            className="mt-6 block w-full rounded-2xl bg-green-600 px-5 py-4 text-center text-base font-semibold text-white shadow-sm"
          >
            Plačaj varno 100,00 €
          </Link>
        </div>
      </section>
    </main>
  );
}