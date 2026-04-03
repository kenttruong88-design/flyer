import Link from 'next/link';
import { Header, Shell, fmt } from '@/components/ui';
import { getRetailerArchive } from '@/lib/flyers';

export default async function RetailerPage({ params }: { params: { slug: string } }) {
  const archive = await getRetailerArchive(params.slug);
  const retailer = archive[0]?.retailer || params.slug;

  return (
    <Shell>
      <Header />
      <section className="section-title">
        <div>
          <h2>{retailer} archive</h2>
          <p>Published flyer links for this retailer.</p>
        </div>
        <Link className="button button-secondary" href="/">Back home</Link>
      </section>

      <div className="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Week</th>
              <th>Valid dates</th>
              <th>Link</th>
            </tr>
          </thead>
          <tbody>
            {archive.map((item) => (
              <tr key={item.id}>
                <td>{item.title}</td>
                <td>{item.week ?? '—'}</td>
                <td>{fmt(item.validFrom)} – {fmt(item.validTo)}</td>
                <td><a className="button" href={item.url} target="_blank" rel="noopener noreferrer">View flyer</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}
