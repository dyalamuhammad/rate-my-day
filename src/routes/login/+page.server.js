import { fail, redirect } from "@sveltejs/kit";

export async function load({ locals }) {
  const { user } = await locals.safeGetSession();
  if (user) throw redirect(303, "/");
  return {};
}

export const actions = {
  default: async ({ locals, url }) => {
    const { data, error } = await locals.supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${url.origin}/auth/callback`,
      },
    });

    if (error) return fail(400, { message: error.message });
    throw redirect(303, data.url, { external: true });
  },
};
