import Link from "next/link";

export const metadata = {
  title: "Terms of Service",
  description: "Terms and conditions for using Two by Trail.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12 md:py-16 text-[#F5F0E6]/85">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs font-[family-name:var(--font-space-mono)] uppercase tracking-widest text-[#C9A24D] hover:underline"
      >
        &larr; Back to Two by Trail
      </Link>

      <h1 className="mt-6 font-[family-name:var(--font-playfair)] text-3xl md:text-4xl font-semibold tracking-tight text-[#F5F0E6]">
        Terms of Service
      </h1>
      <p className="mt-2 font-[family-name:var(--font-space-mono)] text-xs uppercase tracking-wider text-[#F5F0E6]/60">
        Last updated: December 31, 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed">
        <section>
          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-medium text-[#C9A24D]">
            1. Acceptance of Terms
          </h2>
          <p className="mt-2">
            By accessing or creating an account on Two by Trail, you agree to
            these Terms of Service and our{" "}
            <Link href="/privacy" className="text-[#C9A24D] underline">
              Privacy Policy
            </Link>
            . If you do not agree, please discontinue use of the site. You are
            responsible for keeping your login credentials secure and for all
            activity under your account.
          </p>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-medium text-[#C9A24D]">
            2. Travel Information &amp; AI-Assisted Content
          </h2>
          <p className="mt-2">
            Guides, offbeat picks, itineraries, and daily dispatches on Two by
            Trail&mdash;including content assisted by AI (Google Gemini
            APIs)&mdash;are provided for general informational and inspirational
            purposes only. Schedules, prices, road conditions, permits, and
            local rules change frequently; always verify critical details with
            official or local sources before traveling.
          </p>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-medium text-[#C9A24D]">
            3. Connector &amp; Personal Safety
          </h2>
          <p className="mt-2">
            The <em>Connector</em> section lets you learn from explorers who
            have already visited the destination you want to visit&mdash;and, if
            your travel vibe matches with someone, plan a trip together. Two by
            Trail does not conduct background checks, verify identities, or
            supervise in-person trips. You are responsible for exercising your
            own judgment, meeting in public places first, informing someone you
            trust of your plans, and taking standard personal safety precautions
            when interacting or traveling with others.
          </p>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-medium text-[#C9A24D]">
            4. User Content &amp; Conduct
          </h2>
          <p className="mt-2">
            When you submit stories, photos, messages, or feedback through{" "}
            <em>Add Your Experience</em>, <em>Connector</em>, or{" "}
            <em>Settings</em>, you retain ownership of your content while
            granting Two by Trail permission to display it within the platform.
            You agree not to post unlawful, harassing, misleading, or infringing
            content, and you may delete your published stories or account at any
            time from the app. We reserve the right to review, moderate, or
            remove content or suspend accounts that violate these rules.
          </p>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-medium text-[#C9A24D]">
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
          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-medium text-[#C9A24D]">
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