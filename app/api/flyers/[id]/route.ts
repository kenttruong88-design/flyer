import { NextResponse } from 'next/server';
import { getFlyerById, updateFlyer } from '@/lib/flyers';

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const flyer = await getFlyerById(params.id);
  if (!flyer) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(flyer);
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const patch = await request.json();
  const updated = await updateFlyer(params.id, patch);
  if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(updated);
}
