import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const payload = await request.json();

  const response = await fetch(new URL('/api/flyers', request.url), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}
