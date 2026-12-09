import { fail } from "@sveltejs/kit";

export async function load({ locals }) {
  const { data: posts } = await locals.supabase
    .from("vibe_posts")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  return { posts: posts ?? [] };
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
};
