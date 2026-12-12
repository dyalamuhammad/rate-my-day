export async function load({ locals }) {
  const { user } = locals;
  return {
    user: user
      ? {
          id: user.id,
          email: user.email,
          name:
            user.user_metadata?.full_name ||
            user.user_metadata?.name ||
            user.email,
        }
      : null,
  };
}
