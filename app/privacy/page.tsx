import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | Two by Trail",
  description: "How Two by Trail collects, uses, and protects your data.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 text-neutral-800">
      <Link
        href="/"
        className="text-sm text-neutral-500 hover:text-neutral-900"
      >
        &larr; Back to Two by Trail
      </Link>

      <h1 className="mt-6 text-3xl font-semibold tracking-tight text-neutral-900">
        Privacy Policy
      </h1>
      <p className="mt-2 text-sm text-neutral-500">
        Last updated: December 28, 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed">
        <section>
          <h2 className="text-lg font-medium text-neutral-900">
            1. Information We Collect
          </h2>
          <p className="mt-2">
            When you use Two by Trail, we may collect account details (such as
            your name and email address), travel preferences you choose to share
            when generating guides or connecting with fellow travelers, and any
            stories or feedback you submit directly to the platform.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-medium text-neutral-900">
            2. How We Use Your Information
          </h2>
          <p className="mt-2">
            We use this information to operate the site, personalize travel
            guides, display approved community stories, and help match
            travelers with compatible routes or vibes. We do not sell your
            personal information to third parties.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-medium text-neutral-900">
            3. Third-Party Services
          </h2>
          <p className="mt-2">
            Two by Trail relies on trusted infrastructure providers to run the
            service: Vercel for hosting, Supabase for database storage and
            authentication, and Google Gemini APIs to help generate travel
            guides and daily dispatches. Each provider processes data in
            accordance with its own privacy terms.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-medium text-neutral-900">
            4. Data Retention &amp; Your Choices
          </h2>
          <p className="mt-2">
            You may request access to, correction of, or deletion of your
            account data and submitted stories at any time by contacting us.
            Standard server logs may be retained briefly for security and
            troubleshooting.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-medium text-neutral-900">
            5. Contact Us
          </h2>
          <p className="mt-2">
            If you have questions about this Privacy Policy or your data, reach
            out via the contact option on Two by Trail.
          </p>
        </section>
      </div>
    </main>
  );
}