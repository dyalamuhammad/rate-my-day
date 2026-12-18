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

<div class="mt-3 flex items-center gap-3">
  {#if cover}
    <img
      src={cover}
      alt=""
      class="w-12 h-12 border-2 border-outline shrink-0"
    />
  {/if}
  <div class="min-w-0 flex-1">
    <p class="text-sm font-semibold truncate">🎵 {title}</p>
    <p class="text-xs text-on-surface-muted truncate">{artist}</p>
  </div>
  {#if previewUrl}
    <button
      type="button"
      onclick={toggle}
      class="shrink-0 w-9 h-9 pixel-btn p-0 flex items-center justify-center"
      aria-label={playing ? "Pause" : "Play"}
    >
      {#if playing}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          class="w-4 h-4"
        >
          <rect x="6" y="4" width="4" height="16" />
          <rect x="14" y="4" width="4" height="16" />
        </svg>
      {:else}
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
