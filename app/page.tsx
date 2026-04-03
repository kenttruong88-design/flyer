import { FlyerCard, Header, Shell, Stat } from '@/components/ui';
import { getAllFlyers, getLatestPublishedByRetailer } from '@/lib/flyers';

export default async function HomePage() {
  const latest = await getLatestPublishedByRetailer();
  const all = await getAllFlyers();
  const pending = all.filter((item) => item.status === 'needs_review').length;
  const approved = all.filter((item) => item.status === 'approved').length;

  return (
    <Shell>
      <Header />

      <section className="grid grid-4">
        <Stat label="Retailers tracked" value={latest.length} />
        <Stat label="Published flyers" value={latest.length} />
        <Stat label="Pending review" value={pending} />
        <Stat label="Approved" value={approved} />
      </section>

      <section className="section-title">
        <div>
          <h2>Latest published flyer links</h2>
          <p>The public site only links to the supermarkets’ official flyer pages.</p>
        </div>
      </section>

      <section className="grid grid-3">
        {latest.map((flyer) => (
          <FlyerCard key={flyer.id} {...flyer} />
        ))}
      </section>

      <section className="section-title">
        <div>
          <h2>How this launches</h2>
          <p>Start with the demo data in this repo, then swap the file store for Supabase or Postgres.</p>
        </div>
      </section>
      <section className="grid grid-2">
        <div className="panel">
          <h3>Inbox → Review → Publish</h3>
          <p className="muted">
            Newsletter emails feed an intake workflow, each flyer link is checked in admin, then the site
            publishes the latest approved outbound link per retailer.
          </p>
        </div>
        <div className="panel">
          <h3>Code-first deployment</h3>
          <p className="muted">
            Deploy the Next.js app to Vercel, Netlify, or your own server. The README explains how to run the demo
            locally and how to replace the JSON file with a production database.
          </p>
        </div>
      </section>

      <p className="footer">This starter ships with local demo data so you can launch the UI from code immediately.</p>
    </Shell>
  );
}
