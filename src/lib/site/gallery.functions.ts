import { createServerFn } from "@tanstack/react-start";

const BUCKET = "farm-gallery";

// Public read of the showcase gallery: returns only short-lived signed URLs, never raw storage access.
export const listGalleryPhotos = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.storage
    .from(BUCKET)
    .list("", { limit: 50, sortBy: { column: "created_at", order: "desc" } });
  if (error) throw new Error("Could not load photos");
  const names = (data ?? []).filter((f) => f.id).map((f) => f.name);
  if (names.length === 0) return [];
  const { data: urls, error: e2 } = await supabaseAdmin.storage.from(BUCKET).createSignedUrls(names, 3600);
  if (e2) throw new Error("Could not load photos");
  return (urls ?? []).flatMap((u, i) => (u.signedUrl ? [{ name: names[i] ?? "", url: u.signedUrl }] : []));
});
