"use client";

import Link from "next/link";

type GameCardProps = {
  title: string;
  description: string;
  emoji: string;
  href: string;
  accent: string;
};

export function GameCard({ title, description, emoji, href, accent }: GameCardProps) {
  return (
    <Link
      href={href}
      className={`group block rounded-2xl border border-white/10 bg-white/5 p-6 shadow-lg backdrop-blur transition hover:-translate-y-1 hover:bg-white/10 ${accent}`}
    >
      <div className="mb-4 text-4xl">{emoji}</div>
      <h2 className="mb-2 text-xl font-bold text-white">{title}</h2>
      <p className="text-sm text-slate-300">{description}</p>
      <p className="mt-4 text-sm font-semibold text-amber-300 group-hover:text-amber-200">
        Play 10 random questions →
      </p>
    </Link>
  );
}

export function PageShell({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}) {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 px-4 py-10 text-white">
      <div className="mx-auto w-full max-w-4xl">
        {(title || subtitle) && (
          <header className="mb-8 text-center">
            {title && <h1 className="text-4xl font-black tracking-tight sm:text-5xl">{title}</h1>}
            {subtitle && <p className="mt-3 text-slate-300">{subtitle}</p>}
          </header>
        )}
        {children}
      </div>
    </main>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  type = "button",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="rounded-xl bg-amber-400 px-5 py-3 font-bold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
  href,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
}) {
  const className =
    "inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-5 py-3 font-semibold text-white transition hover:bg-white/10";

  if (href) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={className}>
      {children}
    </button>
  );
}
