import { redirect } from "@sveltejs/kit";

export async function load({ locals }) {
  const { user } = await locals.safeGetSession();
  if (!user) throw redirect(303, "/login");

  const { data: posts } = await locals.supabase
    .from("vibe_posts")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return {
    posts: posts ?? [],
    email: user.email,
    name:
      user.user_metadata?.full_name || user.user_metadata?.name || user.email,
  };
}
