import Link from "next/link";

export const metadata = {
  title: "Terms of Service | Two by Trail",
  description: "Terms and conditions for using Two by Trail.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 text-neutral-800">
      <Link
        href="/"
        className="text-sm text-neutral-500 hover:text-neutral-900"
      >
        &larr; Back to Two by Trail
      </Link>

      <h1 className="mt-6 text-3xl font-semibold tracking-tight text-neutral-900">
        Terms of Service
      </h1>
      <p className="mt-2 text-sm text-neutral-500">
        Last updated: December 28, 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed">
        <section>
          <h2 className="text-lg font-medium text-neutral-900">
            1. Acceptance of Terms
          </h2>
          <p className="mt-2">
            By accessing or using Two by Trail, you agree to these Terms of
            Service. If you do not agree, please discontinue use of the site.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-medium text-neutral-900">
            2. Travel Information &amp; AI-Assisted Content
          </h2>
          <p className="mt-2">
            Guides, routes, and daily dispatches on Two by Trail—including
            content assisted by AI—are provided for general informational and
            inspirational purposes only. Schedules, prices, road conditions, and
            local rules change frequently; always verify critical details with
            official or local sources before traveling.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-medium text-neutral-900">
            3. Co-Traveler Connections &amp; Personal Safety
          </h2>
          <p className="mt-2">
            Two by Trail helps travelers discover compatible travel companions,
            but does not conduct background checks or supervise in-person trips.
            You are responsible for exercising your own judgment, verifying
            identities, and taking standard personal safety precautions when
            meeting or traveling with others.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-medium text-neutral-900">
            4. User Content &amp; Conduct
          </h2>
          <p className="mt-2">
            When you submit stories, messages, or reviews, you agree not to post
            unlawful, harassing, misleading, or infringing content. We reserve
            the right to review, moderate, or remove content at our discretion.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-medium text-neutral-900">
            5. Limitation of Liability
          </h2>
          <p className="mt-2">
            Two by Trail is provided &ldquo;as is&rdquo; without warranties of
            any kind. To the fullest extent permitted by law, Two by Trail is
            not liable for travel disruptions, losses, injuries, or disputes
            arising from use of the platform or interactions between users.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-medium text-neutral-900">
            6. Changes to These Terms
          </h2>
          <p className="mt-2">
            We may update these terms as Two by Trail grows. Continued use of
            the site after updates are posted constitutes acceptance of the
            revised terms.
          </p>
        </section>
      </div>
    </main>
  );
}