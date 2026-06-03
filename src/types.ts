export type StickerStatus = "missing" | "owned" | "duplicate";

export interface Sticker {
  id: number;
  number: string;
  category: string;
  subcategory: string | null;
  teamId: number | null;
  status: StickerStatus;
}

export interface StickerStats {
  total: number;
  owned: number;
  duplicates: number;
  missing: number;
  percentage: number;
  byCategory: CategoryStat[];
  duplicateDetails: DuplicateDetail[];
}

export interface CategoryStat {
  name: string;
  total: number;
  owned: number;
  duplicates: number;
  missing: number;
}

export interface DuplicateDetail {
  id: number;
  number: string;
  category: string;
}

export interface Trade {
  id: number;
  offeredBy: number;
  offerStickers: number[] | null;
  requestStickers: number[] | null;
  status: string;
  message: string | null;
  createdAt: Date;
  traderName?: string | null;
}

export type ViewTab = "collection" | "stats" | "trades";
