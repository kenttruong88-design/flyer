import { NextResponse } from 'next/server';
import { updateFlyer } from '@/lib/flyers';

export async function POST(request: Request) {
  const { id } = await request.json();
  if (!id) return NextResponse.json({ error: 'Missing flyer id' }, { status: 400 });
  const updated = await updateFlyer(String(id), { status: 'published' });
  if (!updated) return NextResponse.json({ error: 'Flyer not found' }, { status: 404 });
  return NextResponse.json({ ok: true, flyer: updated, revalidate: ['/', `/retailer/${updated.slug}`] });
}
