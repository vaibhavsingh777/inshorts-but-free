import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { site } from "@/config/site";
import { getSupabaseServer } from "@/lib/supabase/server";
import { formatDate } from "@/lib/game/day";
import { Feed, type Story } from "@/components/Feed";
import { Message, Splash } from "@/components/Screens";

// The original reading pilot, kept for readers who signed up for it.
// Needs a Google account (anonymous game players are sent to /login).

export const metadata: Metadata = {
  title: `${site.name} — ${site.tagline}`,
  description: site.description,
};

export default function BriefPage() {
  return (
    <Suspense fallback={<Splash label={site.name} />}>
      <Brief />
    </Suspense>
  );
}

async function Brief() {
  const supabase = await getSupabaseServer();

  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims || auth.claims.is_anonymous) redirect("/login");

  // RLS only returns stories dated today (IST) or earlier.
  // Fetch the newest ones and keep only the latest day's brief.
  const { data, error } = await supabase
    .from("stories")
    .select("id, brief_date, position, headline, body, source_name, source_url")
    .order("brief_date", { ascending: false })
    .order("position", { ascending: true })
    .limit(60);

  if (error) {
    return (
      <Message
        eyebrow={site.name}
        title="Couldn't load today's brief."
        body="Please refresh in a moment."
      />
    );
  }

  const latestDate = data?.[0]?.brief_date as string | undefined;
  if (!latestDate) {
    return (
      <Message
        eyebrow={site.name}
        title="Today's brief is being written."
        body="Check back after 8 AM IST."
      />
    );
  }

  const stories = (data as Story[]).filter((s) => s.brief_date === latestDate);
  const meta = auth.claims.user_metadata as { full_name?: string } | undefined;
  const firstName = meta?.full_name?.split(" ")[0] ?? "";

  return <Feed stories={stories} dateLabel={formatDate(latestDate)} firstName={firstName} />;
}
