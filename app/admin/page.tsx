import AdminConsole from '@/components/AdminConsole';
import { Header, Shell } from '@/components/ui';
import { getAllFlyers } from '@/lib/flyers';

export default async function AdminPage() {
  const flyers = await getAllFlyers();

  return (
    <Shell>
      <Header />
      <section className="section-title">
        <div>
          <h2>Admin review</h2>
          <p>Edit flyer metadata, confirm the official URL, and publish the latest weekly link.</p>
        </div>
      </section>
      <AdminConsole initialFlyers={flyers} />
      <div className="notice">
        Demo note: this starter keeps data in <code>data/flyers.json</code>. For production, replace it with Supabase or Postgres and add real auth.
      </div>
    </Shell>
  );
}
