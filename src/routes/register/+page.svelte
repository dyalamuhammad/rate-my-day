<script>
  import { enhance } from '$app/forms';
  let { form } = $props();
</script>

<div class="min-h-screen flex items-center justify-center bg-gray-50 p-4">
  <div class="w-full max-w-sm bg-white p-6 rounded-lg shadow space-y-4">
    <h1 class="text-xl font-bold text-center">Register</h1>

    {#if form?.message}
      <p class="text-red-500 text-sm">{form.message}</p>
    {/if}

    <form method="POST" use:enhance class="space-y-3">
      <input name="email" type="email" placeholder="Email" required
        class="w-full border p-2 rounded" />
      <input name="password" type="password" placeholder="Password (min 6)" required minlength="6"
        class="w-full border p-2 rounded" />
      <button class="w-full bg-black text-white py-2 rounded hover:bg-gray-800">
        Sign up
      </button>
    </form>

    <p class="text-sm text-center text-gray-600">
      Sudah punya akun? <a href="/login" class="underline">Login</a>
    </p>
  </div>
</div>