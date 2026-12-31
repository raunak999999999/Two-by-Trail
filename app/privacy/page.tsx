import Link from "next/link";

export const metadata = {
  title: "Privacy Policy",
  description: "How Two by Trail collects, uses, and protects your data.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12 md:py-16 text-[#F5F0E6]/85">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs font-[family-name:var(--font-space-mono)] uppercase tracking-widest text-[#C9A24D] hover:underline"
      >
        &larr; Back to Two by Trail
      </Link>

      <h1 className="mt-6 font-[family-name:var(--font-playfair)] text-3xl md:text-4xl font-semibold tracking-tight text-[#F5F0E6]">
        Privacy Policy
      </h1>
      <p className="mt-2 font-[family-name:var(--font-space-mono)] text-xs uppercase tracking-wider text-[#F5F0E6]/60">
        Last updated: December 31, 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed">
        <section>
          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-medium text-[#C9A24D]">
            1. Information We Collect
          </h2>
          <p className="mt-2">
            When you use Two by Trail, we may collect account details (such as
            your name, email address, and password handled securely via Supabase
            Auth), optional profile details you choose to add in Settings
            (home city, gender, profile photo, social link, travel bio, places
            you&apos;ve covered, travel interests, and upcoming trip plans), as
            well as any stories, photos, messages in <em>Connector</em>, or
            feedback you submit directly to the platform. We also record the
            timestamp when you accept this Privacy Policy, your in-app
            notification read status, and basic browser preferences (such as
            dismissing the first-time Site Guide via <code>localStorage</code>).
          </p>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-medium text-[#C9A24D]">
            2. How We Use Your Information
          </h2>
          <p className="mt-2">
            We use this information to operate the site, maintain your account,
            personalize travel guides, display approved community stories,
            deliver real-time notifications, respond to feedback, and help
            explorers learn from past visitors and connect with compatible
            travel vibes in <em>Connector</em>. We do not sell your personal
            information to third parties.
          </p>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-medium text-[#C9A24D]">
            3. Third-Party Services
          </h2>
          <p className="mt-2">
            Two by Trail relies on trusted infrastructure providers to run the
            service: Vercel for hosting and privacy-friendly analytics, Supabase
            for database storage, file storage (avatars and story photos),
            real-time notifications, and authentication, and Google Gemini APIs
            to help generate travel guides and daily dispatches. Each provider
            processes data in accordance with its own privacy terms.
          </p>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-medium text-[#C9A24D]">
            4. Data Retention &amp; Your Choices
          </h2>
          <p className="mt-2">
            You can update your profile details, delete stories you have
            published, or permanently delete your account at any time from{" "}
            <strong>Settings</strong>. Note that content you publish in{" "}
            <em>Story of the Week</em> or profile details shown in{" "}
            <em>Connector</em> are visible to other users, so avoid sharing
            sensitive personal details in public posts or chats. Standard server
            logs may be retained briefly for security and troubleshooting.
          </p>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-medium text-[#C9A24D]">
            5. Contact Us
          </h2>
          <p className="mt-2">
            If you have questions about this Privacy Policy or your data, reach
            out via the Feedback / Contact option in <strong>Settings</strong>{" "}
            on Two by Trail.
          </p>
        </section>
      </div>
    </main>
  );
}