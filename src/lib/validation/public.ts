import { z } from "zod";
import { safeText } from "@/lib/validation/common";

export const reviewSchema = z.object({
  appSlug: z.string().min(2).max(100),
  name: safeText(80, 2).default("زائر"),
  rating: z.number().int().min(1).max(5),
  comment: safeText(1200, 10),
});

export const contactSchema = z.object({
  name: safeText(100, 2),
  email: z.string().trim().email().max(254),
  subject: safeText(160, 3),
  message: safeText(4000, 15),
});
