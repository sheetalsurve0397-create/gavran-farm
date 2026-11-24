import { describe, expect, it } from "vitest";
import { averageRating, pendingCount, reviewSchema } from "./reviews";

describe("reviews", () => {
  it("accepts star ratings 1 to 5 only", () => {
    const base = { name: "सुनील", place: "वाडीकोतावडे", comment: "छान अंडी" };
    expect(reviewSchema.safeParse({ ...base, rating: 5 }).success).toBe(true);
    expect(reviewSchema.safeParse({ ...base, rating: 1 }).success).toBe(true);
    expect(reviewSchema.safeParse({ ...base, rating: 0 }).success).toBe(false);
    expect(reviewSchema.safeParse({ ...base, rating: 6 }).success).toBe(false);
  });

  it("requires name, village/city and comment", () => {
    expect(reviewSchema.safeParse({ name: " ", place: "पुणे", rating: 4, comment: "ok" }).success).toBe(false);
    expect(reviewSchema.safeParse({ name: "Asha", place: "", rating: 4, comment: "ok" }).success).toBe(false);
    expect(reviewSchema.safeParse({ name: "Asha", place: "पुणे", rating: 4, comment: "" }).success).toBe(false);
  });

  it("counts only pending reviews for the badge", () => {
    expect(pendingCount([{ status: "pending" }, { status: "approved" }, { status: "pending" }])).toBe(2);
  });

  it("averages ratings to one decimal", () => {
    expect(averageRating([{ rating: 5 }, { rating: 4 }, { rating: 4 }])).toBe(4.3);
    expect(averageRating([])).toBe(0);
  });
});
