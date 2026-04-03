export type FlyerStatus =
  | 'received'
  | 'needs_review'
  | 'approved'
  | 'published'
  | 'expired'
  | 'rejected';

export type Flyer = {
  id: string;
  retailer: string;
  slug: string;
  title: string;
  week: number | null;
  validFrom: string;
  validTo: string;
  url: string;
  backupUrl: string;
  sourceSender: string;
  sourceSubject: string;
  receivedAt: string;
  status: FlyerStatus;
  reviewNotes: string;
};
