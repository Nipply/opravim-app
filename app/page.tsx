import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <section className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center">
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-blue-600">Opravim</p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
            Najdi preverjenega izvajalca za lokalna opravila.
          </h1>

          <p className="mt-4 text-base leading-7 text-slate-600">
            Objavi opravilo, prejmi ponudbe preverjenih izvajalcev in izberi
            najboljšega za svoje delo.
          </p>

          <div className="mt-6 space-y-3">
            <Link
  href="/post-task"
  className="block w-full rounded-2xl bg-blue-600 px-5 py-4 text-center text-base font-semibold text-white shadow-sm"
>
  Objavi opravilo
</Link>

            <Link
              href="/provider"
              className="block w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 text-center text-base font-semibold text-slate-900"
            >
              Postani izvajalec
            </Link>
            <Link
  href="/tasks"
  className="block rounded-2xl border border-slate-200 bg-white px-5 py-4 text-center text-base font-semibold text-slate-900 shadow-sm"
>
  Poglej odprta opravila
</Link>
            <Link
  href="/admin"
  className="block w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-center text-base font-semibold text-slate-700"
>
  Admin demo
</Link>
<Link
  href="/providers"
  className="block rounded-2xl border border-slate-200 bg-white px-5 py-4 text-center text-base font-semibold text-slate-900 shadow-sm"
>
  Poglej izvajalce
</Link>
          </div>
        </div>
      </section>
    </main>
  );
}