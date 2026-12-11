export type PublicScreenshot = { id: string; url: string; alt: string; sortOrder: number };
export type PublicChangelog = { id: string; version: string; notes: string; releasedAt: Date | string };
export type PublicReview = {
  id: string;
  displayName: string;
  rating: number;
  comment: string;
  createdAt: Date | string;
};

export type PublicApp = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  version: string;
  minAndroidVersion: string;
  fileSizeBytes: number;
  iconUrl: string;
  ratingAverage: number;
  ratingCount: number;
  downloads: number;
  isFeatured: boolean;
  updatedAt: Date | string;
  apkAvailable: boolean;
  apkSha256: string | null;
  screenshots: PublicScreenshot[];
  changelogs: PublicChangelog[];
  reviews: PublicReview[];
};
