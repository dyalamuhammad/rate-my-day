<script>
  import { audioManager } from "#lib/audioManager.svelte.js";

  let { id, title, artist, cover, previewUrl } = $props();

  let playing = $derived(
    audioManager.currentId === id && audioManager.isPlaying,
  );
  function toggle() {
    if (!previewUrl) return;
    audioManager.play(id, previewUrl);
  }
</script>

<div class="mt-2 flex items-center gap-3">
  {#if cover}
    <img src={cover} alt="" class="w-10 h-10 rounded" />
  {/if}
  <div class="min-w-0 flex-1">
    <p class="text-sm font-medium truncate">🎵 {title}</p>
    <p class="text-xs text-gray-500 truncate">{artist}</p>
  </div>
  {#if previewUrl}
    <button
      type="button"
      onclick={toggle}
      class="shrink-0 w-8 h-8 rounded-full bg-black text-white text-xs flex items-center justify-center"
      aria-label={playing ? "Pause" : "Play"}
    >
      {#if playing}
        <!-- Pause Icon -->
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          class="w-4 h-4"
        >
          <rect x="6" y="4" width="4" height="16" rx="1" />
          <rect x="14" y="4" width="4" height="16" rx="1" />
        </svg>
      {:else}
        <!-- Play Icon -->
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          class="w-4 h-4 ml-0.5"
        >
          <path
            d="M7 4.5a1 1 0 0 1 1.5-.86l11 6.5a1 1 0 0 1 0 1.72l-11 6.5A1 1 0 0 1 7 17.5v-13Z"
          />
        </svg>
      {/if}
    </button>
  {/if}
</div>
