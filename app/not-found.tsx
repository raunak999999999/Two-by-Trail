import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-neutral-500">
        404 · Off Route
      </p>
      <h1 className="mt-4 font-serif text-4xl font-semibold tracking-tight text-neutral-900 sm:text-5xl">
        This trail ran cold.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-600 sm:text-base">
        The page or dispatch you were looking for doesn&apos;t exist, or the
        path has shifted. Head back to the basecamp for today&apos;s notes.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center rounded-full bg-neutral-900 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-700"
      >
        Back to Two by Trail
      </Link>
    </main>
  );
}