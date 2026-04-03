import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const secret = request.headers.get('x-revalidate-secret');
  if (process.env.REVALIDATE_SECRET && secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ error: 'Invalid secret' }, { status: 401 });
  }

  const payload = await request.json().catch(() => ({ paths: ['/'] }));
  const paths = Array.isArray(payload.paths) && payload.paths.length ? payload.paths : ['/'];
  for (const path of paths) revalidatePath(path);

  return NextResponse.json({ revalidated: true, paths });
}
