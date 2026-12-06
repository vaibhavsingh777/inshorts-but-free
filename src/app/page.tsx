import { Suspense } from "react";
import { redirect } from "next/navigation";
import { site } from "@/config/site";
import { getSupabaseServer } from "@/lib/supabase/server";
import { Feed, type Story } from "@/components/Feed";

export default function Home() {
  return (
    <Suspense fallback={<Splash />}>
      <Brief />
    </Suspense>
  );
}

async function Brief() {
  const supabase = await getSupabaseServer();

  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) redirect("/login");

  // RLS only returns stories dated today (IST) or earlier.
  // Fetch the newest ones and keep only the latest day's brief.
  const { data, error } = await supabase
    .from("stories")
    .select("id, brief_date, position, headline, body, source_name, source_url")
    .order("brief_date", { ascending: false })
    .order("position", { ascending: true })
    .limit(60);

  if (error) {
    return <Message title="Couldn't load today's brief." body="Please refresh in a moment." />;
  }

  const latestDate = data?.[0]?.brief_date as string | undefined;
  if (!latestDate) {
    return (
      <Message
        title="Today's brief is being written."
        body="Check back after 8 AM IST."
      />
    );
  }

  const stories = (data as Story[]).filter((s) => s.brief_date === latestDate);
  const meta = auth.claims.user_metadata as { full_name?: string } | undefined;
  const firstName = meta?.full_name?.split(" ")[0] ?? "";

  return (
    <Feed
      stories={stories}
      dateLabel={formatDate(latestDate)}
      firstName={firstName}
    />
  );
}

function formatDate(isoDate: string) {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

function Splash() {
  return (
    <main className="flex h-dvh items-center justify-center">
      <p className="animate-pulse font-serif text-3xl text-muted">{site.name}</p>
    </main>
  );
}

function Message({ title, body }: { title: string; body: string }) {
  return (
    <main className="flex h-dvh flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-muted">
        {site.name}
      </p>
      <h1 className="mt-4 font-serif text-3xl">{title}</h1>
      <p className="mt-2 text-muted">{body}</p>
    </main>
  );
}
