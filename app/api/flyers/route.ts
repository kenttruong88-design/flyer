import { NextResponse } from 'next/server';
import { getAllFlyers, insertFlyer, normalizeRetailer, extractUrls, pickBestFlyerUrl, extractWeekAndDates } from '@/lib/flyers';
import { Flyer } from '@/lib/types';

export async function GET() {
  const flyers = await getAllFlyers();
  return NextResponse.json(flyers);
}

export async function POST(request: Request) {
  const payload = await request.json();
  const sender = String(payload.sender || '');
  const subject = String(payload.subject || '');
  const body = String(payload.body || '');
  const receivedAt = String(payload.receivedAt || new Date().toISOString());

  const retailerMatch = normalizeRetailer(sender, subject, body);
  const urls = extractUrls(body);
  const flyerUrl = payload.url || pickBestFlyerUrl(urls, retailerMatch.slug);
  const metadata = extractWeekAndDates(subject, body, receivedAt);

  const flyer: Flyer = {
    id: `f-${Date.now()}`,
    retailer: retailerMatch.retailer,
    slug: retailerMatch.slug,
    title: subject || `${retailerMatch.retailer} weekly flyer`,
    week: metadata.week,
    validFrom: metadata.validFrom || new Date(receivedAt).toISOString().slice(0, 10),
    validTo: metadata.validTo || new Date(receivedAt).toISOString().slice(0, 10),
    url: flyerUrl,
    backupUrl: String(payload.backupUrl || ''),
    sourceSender: sender,
    sourceSubject: subject,
    receivedAt,
    status: flyerUrl ? 'needs_review' : 'received',
    reviewNotes: '',
  };

  const created = await insertFlyer(flyer);
  return NextResponse.json(created, { status: 201 });
}
