import { promises as fs } from 'fs';
import path from 'path';
import { Flyer, FlyerStatus } from '@/lib/types';

const filePath = path.join(process.cwd(), 'data', 'flyers.json');

export async function getAllFlyers(): Promise<Flyer[]> {
  const content = await fs.readFile(filePath, 'utf8');
  return JSON.parse(content) as Flyer[];
}

export async function getPublishedFlyers(): Promise<Flyer[]> {
  const flyers = await getAllFlyers();
  return flyers.filter((flyer) => flyer.status === 'published');
}

export async function getFlyerById(id: string): Promise<Flyer | undefined> {
  const flyers = await getAllFlyers();
  return flyers.find((flyer) => flyer.id === id);
}

export async function getLatestPublishedByRetailer(): Promise<Flyer[]> {
  const flyers = await getPublishedFlyers();
  const latest = new Map<string, Flyer>();

  for (const flyer of flyers) {
    const existing = latest.get(flyer.slug);
    if (!existing) {
      latest.set(flyer.slug, flyer);
      continue;
    }

    const currentDate = new Date(flyer.validFrom || flyer.receivedAt).getTime();
    const existingDate = new Date(existing.validFrom || existing.receivedAt).getTime();
    if (currentDate > existingDate) latest.set(flyer.slug, flyer);
  }

  return Array.from(latest.values()).sort((a, b) => a.retailer.localeCompare(b.retailer));
}

export async function getRetailerArchive(slug: string): Promise<Flyer[]> {
  const flyers = await getAllFlyers();
  return flyers
    .filter((flyer) => flyer.slug === slug && flyer.status === 'published')
    .sort((a, b) => new Date(b.validFrom).getTime() - new Date(a.validFrom).getTime());
}

export async function updateFlyer(
  id: string,
  patch: Partial<Pick<Flyer, 'title' | 'week' | 'validFrom' | 'validTo' | 'url' | 'status' | 'reviewNotes'>>,
): Promise<Flyer | null> {
  const flyers = await getAllFlyers();
  const index = flyers.findIndex((flyer) => flyer.id === id);
  if (index === -1) return null;

  flyers[index] = { ...flyers[index], ...patch };
  await fs.writeFile(filePath, JSON.stringify(flyers, null, 2));
  return flyers[index];
}

export async function insertFlyer(flyer: Flyer): Promise<Flyer> {
  const flyers = await getAllFlyers();
  flyers.unshift(flyer);
  await fs.writeFile(filePath, JSON.stringify(flyers, null, 2));
  return flyer;
}

export function normalizeRetailer(sender: string, subject: string, body: string) {
  const retailers = [
    { slug: 'ica', retailer: 'ICA', hints: ['ica.se', 'ica'] },
    { slug: 'coop', retailer: 'Coop', hints: ['coop.se', 'coop'] },
    { slug: 'willys', retailer: 'Willys', hints: ['willys.se', 'willys'] },
    { slug: 'lidl', retailer: 'Lidl', hints: ['lidl.se', 'lidl'] },
    { slug: 'hemkop', retailer: 'Hemköp', hints: ['hemkop.se', 'hemköp', 'hemkop'] },
    { slug: 'city-gross', retailer: 'City Gross', hints: ['citygross.se', 'city gross', 'citygross'] },
  ];

  const corpus = `${sender} ${subject} ${body}`.toLowerCase();
  let best = { score: -1, slug: 'unknown', retailer: 'Unknown' };

  for (const entry of retailers) {
    let score = 0;
    for (const hint of entry.hints) {
      if (corpus.includes(hint)) score += hint.endsWith('.se') ? 10 : 4;
    }
    if (score > best.score) best = { score, slug: entry.slug, retailer: entry.retailer };
  }

  return best;
}

export function extractUrls(input: string): string[] {
  const regex = /https?:\/\/[^\s"'<>\]]+/g;
  return Array.from(new Set(input.match(regex) ?? []));
}

export function pickBestFlyerUrl(urls: string[], slug: string): string {
  const keywords = ['erbjud', 'kampanj', 'veckans', 'reklamblad', 'flyer', 'blad'];
  const negatives = ['unsubscribe', 'avregistrera', 'privacy', 'konto', 'account'];

  const ranked = urls
    .map((url) => {
      const lower = url.toLowerCase();
      let score = 0;
      if (slug !== 'unknown' && lower.includes(slug.replace('-', ''))) score += 8;
      if (lower.endsWith('.pdf')) score += 4;
      if (keywords.some((kw) => lower.includes(kw))) score += 6;
      if (negatives.some((kw) => lower.includes(kw))) score -= 12;
      return { url, score };
    })
    .sort((a, b) => b.score - a.score);

  return ranked[0]?.url ?? '';
}

export function extractWeekAndDates(subject: string, body: string, receivedAt: string) {
  const corpus = `${subject}\n${body}`;
  const weekMatch = corpus.match(/(?:vecka|v\.?|week)\s*(\d{1,2})/i);
  const week = weekMatch ? Number(weekMatch[1]) : null;

  let validFrom = '';
  let validTo = '';
  const rangeMatch = corpus.match(/(\d{1,2})[\/\.\-](\d{1,2})\s*[–\-—]\s*(\d{1,2})[\/\.\-](\d{1,2})/);
  if (rangeMatch) {
    const year = new Date(receivedAt).getFullYear();
    validFrom = `${year}-${String(rangeMatch[2]).padStart(2, '0')}-${String(rangeMatch[1]).padStart(2, '0')}`;
    validTo = `${year}-${String(rangeMatch[4]).padStart(2, '0')}-${String(rangeMatch[3]).padStart(2, '0')}`;
  }

  return { week, validFrom, validTo };
}

export function nextStatus(current: FlyerStatus): FlyerStatus {
  switch (current) {
    case 'received': return 'needs_review';
    case 'needs_review': return 'approved';
    case 'approved': return 'published';
    default: return current;
  }
}
