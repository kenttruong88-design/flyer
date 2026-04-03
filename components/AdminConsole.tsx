'use client';

import { useMemo, useState } from 'react';
import { Flyer } from '@/lib/types';

export default function AdminConsole({ initialFlyers }: { initialFlyers: Flyer[] }) {
  const [flyers, setFlyers] = useState(initialFlyers);
  const [selectedId, setSelectedId] = useState(initialFlyers[0]?.id ?? '');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const selected = flyers.find((item) => item.id === selectedId) ?? flyers[0];

  const visible = useMemo(() => {
    return flyers.filter((flyer) => {
      const statusMatch = statusFilter === 'all' || flyer.status === statusFilter;
      const q = search.trim().toLowerCase();
      const queryMatch = !q || [flyer.retailer, flyer.title, flyer.sourceSender, flyer.sourceSubject].join(' ').toLowerCase().includes(q);
      return statusMatch && queryMatch;
    });
  }, [flyers, search, statusFilter]);

  function patchSelected(patch: Partial<Flyer>) {
    setFlyers((current) => current.map((item) => (item.id === selectedId ? { ...item, ...patch } : item)));
  }

  async function save() {
    if (!selected) return;
    setSaving(true);
    setMessage('');
    const response = await fetch(`/api/flyers/${selected.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: selected.title,
        week: selected.week,
        validFrom: selected.validFrom,
        validTo: selected.validTo,
        url: selected.url,
        status: selected.status,
        reviewNotes: selected.reviewNotes,
      }),
    });
    setSaving(false);
    setMessage(response.ok ? 'Saved.' : 'Save failed.');
  }

  async function publish() {
    if (!selected) return;
    setSaving(true);
    setMessage('');
    const response = await fetch('/api/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: selected.id }),
    });
    const result = await response.json();
    setSaving(false);
    if (!response.ok) {
      setMessage(result.error || 'Publish failed.');
      return;
    }
    patchSelected({ status: 'published' });
    setMessage('Published. Homepage is ready to refresh.');
  }

  return (
    <div className="grid grid-2">
      <div className="panel">
        <h3>Review queue</h3>
        <div className="row-actions" style={{ marginBottom: 12 }}>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search retailer, sender, subject" />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="received">Received</option>
            <option value="needs_review">Needs review</option>
            <option value="approved">Approved</option>
            <option value="published">Published</option>
            <option value="expired">Expired</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Retailer</th>
                <th>Week</th>
                <th>Status</th>
                <th>Received</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => (
                <tr key={item.id} style={{ background: item.id === selectedId ? '#f2f4f7' : 'transparent', cursor: 'pointer' }} onClick={() => setSelectedId(item.id)}>
                  <td>
                    <strong>{item.retailer}</strong>
                    <div className="muted">{item.sourceSender}</div>
                  </td>
                  <td>{item.week ?? '—'}</td>
                  <td>{item.status}</td>
                  <td>{new Date(item.receivedAt).toLocaleDateString('en-GB')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="panel">
          <h3>Selected flyer</h3>
          <div className="form-grid">
            <label>
              Retailer
              <input value={selected.retailer} readOnly />
            </label>
            <label>
              Week
              <input type="number" value={selected.week ?? ''} onChange={(e) => patchSelected({ week: e.target.value ? Number(e.target.value) : null })} />
            </label>
            <label className="full">
              Title
              <input value={selected.title} onChange={(e) => patchSelected({ title: e.target.value })} />
            </label>
            <label className="full">
              Official flyer URL
              <input value={selected.url} onChange={(e) => patchSelected({ url: e.target.value })} />
            </label>
            <label>
              Valid from
              <input value={selected.validFrom} onChange={(e) => patchSelected({ validFrom: e.target.value })} />
            </label>
            <label>
              Valid to
              <input value={selected.validTo} onChange={(e) => patchSelected({ validTo: e.target.value })} />
            </label>
            <label>
              Status
              <select value={selected.status} onChange={(e) => patchSelected({ status: e.target.value as Flyer['status'] })}>
                <option value="received">received</option>
                <option value="needs_review">needs_review</option>
                <option value="approved">approved</option>
                <option value="published">published</option>
                <option value="expired">expired</option>
                <option value="rejected">rejected</option>
              </select>
            </label>
            <label>
              Backup file
              <input value={selected.backupUrl} readOnly />
            </label>
            <label className="full">
              Source subject
              <input value={selected.sourceSubject} readOnly />
            </label>
            <label className="full">
              Review notes
              <textarea value={selected.reviewNotes} onChange={(e) => patchSelected({ reviewNotes: e.target.value })} />
            </label>
          </div>
          <div className="row-actions">
            <button className="button button-secondary" disabled={saving} onClick={save}>Save changes</button>
            <button className="button" disabled={saving} onClick={publish}>Publish</button>
          </div>
          {message ? <p className="notice">{message}</p> : null}
        </div>
      )}
    </div>
  );
}
