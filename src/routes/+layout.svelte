<script>
  import "../app.css";
  import { page } from "$app/state";
  import { audioManager } from "#lib/audioManager.svelte.js";
  import { afterNavigate } from "$app/navigation";

  let { data, children } = $props();

  let hideNav = $derived(
    page.url.pathname === "/login" || page.url.pathname === "/register",
  );
  let scrolled = $state(false);

  function onScroll() {
    scrolled = window.scrollY > 8;
  }

  afterNavigate(() => {
    audioManager.stop();
  });
</script>

<svelte:window onscroll={onScroll} />

{#if !hideNav}
  <nav
    class="sticky top-0 z-50 border-b-2 border-outline transition-colors duration-120
      {scrolled ? 'bg-surface/90 backdrop-blur-sm' : 'bg-surface'}"
  >
    <div
      class="max-w-[640px] mx-auto px-4 py-3 flex justify-between items-center"
    >
      <a href="/" class="font-extrabold text-lg tracking-tight">Vibe</a>
      <div class="flex gap-3 text-sm items-center">
        {#if data.user}
          <a href="/me" class="font-semibold hover:underline">
            {data.user.name}
          </a>
          <form method="POST" action="/logout">
            <button class="pixel-btn pixel-btn-secondary text-xs px-3 py-1">
              Logout
            </button>
          </form>
        {:else}
          <a href="/login" class="pixel-btn text-xs px-3 py-1">Login</a>
        {/if}
      </div>
    </div>
  </nav>
{/if}

<main class="bg-surface min-h-screen">
  {@render children()}
</main>
