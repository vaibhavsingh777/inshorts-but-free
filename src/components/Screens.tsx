import Link from "next/link";

export function Splash({ label, game = false }: { label: string; game?: boolean }) {
  return game ? (
    <main className="flex h-dvh items-center justify-center bg-g-bg">
      <p className="animate-pulse bg-linear-to-r from-g-gold via-g-pink to-g-violet bg-clip-text font-display text-4xl font-extrabold text-transparent">
        {label}
      </p>
    </main>
  ) : (
    <main className="flex h-dvh items-center justify-center">
      <p className="animate-pulse font-serif text-3xl text-muted">{label}</p>
    </main>
  );
}

export function Message({
  eyebrow,
  title,
  body,
  link,
  game = false,
}: {
  game?: boolean;
  eyebrow: string;
  title: string;
  body: string;
  link?: { href: string; label: string };
}) {
  return (
    <main
      className={`flex h-dvh flex-col items-center justify-center px-6 text-center ${game ? "bg-g-bg text-g-text" : ""}`}
    >
      <p className={`font-mono text-xs uppercase tracking-widest ${game ? "text-g-pink" : "text-muted"}`}>{eyebrow}</p>
      <h1 className={game ? "mt-4 font-display text-3xl font-bold" : "mt-4 font-serif text-3xl"}>{title}</h1>
      <p className={`mt-2 ${game ? "text-g-muted" : "text-muted"}`}>{body}</p>
      {link && (
        <Link href={link.href} className="mt-6 text-sm font-medium underline underline-offset-4">
          {link.label}
        </Link>
      )}
    </main>
  );
}
