import Link from 'next/link';
import { ReactNode } from 'react';

export function Shell({ children }: { children: ReactNode }) {
  return <div className="shell">{children}</div>;
}

export function Header() {
  return (
    <header className="header">
      <div>
        <p className="eyebrow">Sweden supermarket flyer index</p>
        <h1>Weekly official flyer links from major supermarkets in Sweden</h1>
        <p className="lede">
          A code-first starter that ingests email newsletter links, routes them through review,
          and publishes only official outbound flyer URLs.
        </p>
      </div>
      <nav className="nav">
        <Link href="/">Home</Link>
        <Link href="/admin">Admin</Link>
      </nav>
    </header>
  );
}

export function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export function FlyerCard({
  retailer,
  title,
  week,
  validFrom,
  validTo,
  url,
  slug,
}: {
  retailer: string;
  title: string;
  week: number | null;
  validFrom: string;
  validTo: string;
  url: string;
  slug: string;
}) {
  return (
    <article className="card">
      <div className="card-top">
        <div>
          <h3>{retailer}</h3>
          <p>{title}</p>
        </div>
        <span className="badge">{week ? `Week ${week}` : 'Current'}</span>
      </div>
      <p className="muted">Valid {fmt(validFrom)} – {fmt(validTo)}</p>
      <div className="card-actions">
        <a className="button" href={url} target="_blank" rel="noopener noreferrer">View flyer</a>
        <Link className="button button-secondary" href={`/retailer/${slug}`}>Archive</Link>
      </div>
    </article>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return <span className={`badge badge-${status}`}>{status.replace('_', ' ')}</span>;
}

export function fmt(date: string) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
