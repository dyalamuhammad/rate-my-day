import { fail } from "@sveltejs/kit";
const MOODS = ["happy", "capek", "produktif", "biasa"];

export async function load({ locals, url }) {
  const mood = url.searchParams.get("mood") || "";
  const minRating = Number(url.searchParams.get("rating") || 0);

  let query = locals.supabase
    .from("vibe_posts")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (mood) query = query.eq("mood", mood);
  if (minRating) query = query.gte("rating", minRating);

  const { data: posts } = await query;

  return { posts: posts ?? [], mood, minRating };
}

export const actions = {
  create: async ({ request, locals }) => {
    const { user } = await locals.safeGetSession();
    if (!user) return fail(401, { message: "Harus login dulu" });

    const form = await request.formData();
    const mood = form.get("mood");
    const highlight = form.get("highlight");
    const song = form.get("song");
    const rating = Number(form.get("rating"));

    if (!mood || !highlight)
      return fail(400, { message: "Mood & highlight wajib" });

    if (!MOODS.includes(mood))
      return fail(400, { message: "Mood tidak valid" });

    const { error } = await locals.supabase.from("vibe_posts").insert({
      user_id: user.id,
      mood,
      highlight,
      song: song || null,
      rating,
    });

    if (error) return fail(400, { message: error.message });
    return { success: true };
  },
  delete: async ({ request, locals }) => {
    const { user } = await locals.safeGetSession();
    if (!user) return fail(401, { message: "Harus login dulu" });

    const form = await request.formData();
    const id = form.get("id");

    const { error } = await locals.supabase
      .from("vibe_posts")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) return fail(400, { message: error.message });
    return { success: true };
  },

  update: async ({ request, locals }) => {
    const { user } = await locals.safeGetSession();
    if (!user) return fail(401, { message: "Harus login dulu" });

    const form = await request.formData();
    const id = form.get("id");
    const highlight = form.get("highlight");
    const mood = form.get("mood");
    const song = form.get("song");
    const rating = Number(form.get("rating"));

    if (!MOODS.includes(mood))
      return fail(400, { message: "Mood tidak valid" });

    const { error } = await locals.supabase
      .from("vibe_posts")
      .update({ highlight, mood, song: song || null, rating })
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) return fail(400, { message: error.message });
    return { success: true };
  },
};
