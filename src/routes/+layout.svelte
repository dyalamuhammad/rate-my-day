<script>
  import "../app.css";
  import { page } from "$app/state";
  import { audioManager } from "#lib/audioManager.svelte.js";
  import { afterNavigate } from "$app/navigation";
  let { data, children } = $props();

  let hideNav = $derived(
    page.url.pathname === "/login" || page.url.pathname === "/register",
  );
  afterNavigate(() => {
    audioManager.stop();
  });
</script>

{#if !hideNav}
  <nav class="border-b bg-white">
    <div class="max-w-2xl mx-auto p-4 flex justify-between items-center">
      <a href="/" class="font-bold">Vibe</a>
      <div class="flex gap-4 text-sm items-center">
        {#if data.user}
          <a href="/me" class="hover:underline">{data.user.email}</a>
          <form method="POST" action="/logout">
            <button class="text-red-500 hover:underline">Logout</button>
          </form>
        {:else}
          <a href="/login" class="hover:underline">Login</a>
          <a href="/register" class="hover:underline">Register</a>
        {/if}
      </div>
    </div>
  </nav>
{/if}

<main>
  {@render children()}
</main>
