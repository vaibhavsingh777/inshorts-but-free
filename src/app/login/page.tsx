import Link from "next/link";
import { game, site } from "@/config/site";
import { GoogleButton } from "./GoogleButton";

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm text-center">
        <h1 className="font-serif text-5xl tracking-tight">{site.name}</h1>
        <p className="mt-4 font-serif text-xl leading-snug text-muted">
          {site.tagline}
        </p>

        <ul className="mx-auto mt-8 space-y-1.5 font-mono text-xs uppercase tracking-wider text-muted">
          <li>~15 stories · ~100 words each</li>
          <li>About 6 minutes · Every morning</li>
          <li>No ads · No infinite feed</li>
        </ul>

        <div className="mt-10">
          <GoogleButton />
        </div>

        <p className="mt-6 text-xs leading-relaxed text-muted">
          Sign-in only lets me count how many people read each day.
          <br />
          No emails, no spam, never shared.
        </p>

        <Link href="/" className="mt-10 inline-block text-sm underline underline-offset-4">
          Or play today&apos;s {game.name} puzzle, no sign-in needed →
        </Link>
      </div>
    </main>
  );
}
