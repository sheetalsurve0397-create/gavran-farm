import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Review = Tables<"reviews">;

export const reviewSchema = z.object({
  name: z.string().trim().min(1).max(80),
  place: z.string().trim().min(1).max(80),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(1).max(1000),
});
export type ReviewInput = z.infer<typeof reviewSchema>;

export const reviewKeys = {
  approved: ["reviews", "approved"] as const,
  all: ["reviews", "all"] as const,
};

export async function fetchApprovedReviews(): Promise<Review[]> {
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw error;
  return data;
}

/** Every new review is saved as pending; it is not read back because visitors cannot see pending rows */
export async function submitReview(input: ReviewInput) {
  const v = reviewSchema.parse(input);
  const { error } = await supabase.from("reviews").insert({ ...v, status: "pending" });
  if (error) throw error;
}

export async function fetchAllReviews(): Promise<Review[]> {
  const { data, error } = await supabase.from("reviews").select("*").order("created_at", { ascending: false }).limit(500);
  if (error) throw error;
  return data;
}

export async function approveReview(id: string) {
  const { error } = await supabase.from("reviews").update({ status: "approved" }).eq("id", id);
  if (error) throw error;
}

export async function deleteReview(id: string) {
  const { error } = await supabase.from("reviews").delete().eq("id", id);
  if (error) throw error;
}

export function averageRating(rs: Pick<Review, "rating">[]): number {
  if (rs.length === 0) return 0;
  return Math.round((rs.reduce((s, r) => s + r.rating, 0) / rs.length) * 10) / 10;
}

export function pendingCount(rs: Pick<Review, "status">[]): number {
  return rs.filter((r) => r.status === "pending").length;
}
