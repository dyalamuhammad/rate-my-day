import { fail, redirect } from "@sveltejs/kit";

export async function load({ locals }) {
  const { user } = await locals.safeGetSession();
  if (user) throw redirect(303, "/");
  return {};
}

export const actions = {
  default: async ({ request, locals }) => {
    const form = await request.formData();
    const email = form.get("email");
    const password = form.get("password");

    const { error } = await locals.supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) return fail(400, { message: error.message });

    throw redirect(303, "/");
  },
};
