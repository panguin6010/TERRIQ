import { z } from "zod";

export const STATUSES = ["saved", "owner_found", "contacted", "replied", "declined"] as const;
export type Status = (typeof STATUSES)[number];

export const shortlistPatch = z.object({
  status: z.enum(STATUSES).optional(),
  ownerName: z.string().max(500).optional(),
  ownerAddress: z.string().max(500).optional(),
  letter: z.string().max(20_000).nullable().optional(),
  notes: z.string().max(10_000).optional(),
});
export type ShortlistPatch = z.infer<typeof shortlistPatch>;

export interface ShortlistEntry {
  plotId: string;
  bfs: number;
  municipality: string | null;
  number: string;
  egrid: string | null;
  area: number | null;
  center: [number, number] | null;
  status: Status;
  ownerName: string;
  ownerAddress: string;
  ownerLookedUpAt: string | null;
  letter: string | null;
  notes: string;
}

export const senderSchema = z.object({ name: z.string().max(200), address: z.string().max(500), contact: z.string().max(300) });
export type Sender = z.infer<typeof senderSchema>;
