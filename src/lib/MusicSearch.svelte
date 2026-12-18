<script>
  import { audioManager } from "#lib/audioManager.svelte.js";

  let { onselect = () => {}, initial = null } = $props();

  let query = $state(initial ? `${initial.title} — ${initial.artist}` : "");
  let results = $state([]);
  let loading = $state(false);
  let selected = $state(initial);
  let timer;

  async function search(q) {
    if (q.trim().length < 3) {
      results = [];
      return;
    }
    loading = true;
    try {
      const res = await fetch(`/api/music-search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      results = data.results ?? [];
    } finally {
      loading = false;
    }
  }

  function onInput(e) {
    query = e.target.value;
    selected = null;
    onselect(null);
    clearTimeout(timer);
    timer = setTimeout(() => search(query), 500);
  }

  function pick(item) {
    audioManager.stop();
    selected = item;
    results = [];
    query = `${item.title} — ${item.artist}`;
    onselect(item);
  }

  function clear() {
    selected = null;
    query = "";
    results = [];
    onselect(null);
  }

  function preview(item, e) {
    e.stopPropagation();
    if (!item.previewUrl) return;
    audioManager.play(item.trackId, item.previewUrl);
  }
</script>

<div class="space-y-2">
  <label class="flex flex-col gap-xs">
    <span class="font-label text-label-sm font-semibold">
      Lagu dari iTunes (opsional)
    </span>
    <div class="relative">
      <input
        value={query}
        oninput={onInput}
        placeholder="Cari lagu (min 3 huruf)"
        class="pixel-input pr-8"
      />
      {#if selected}
        <button
          type="button"
          onclick={clear}
          class="absolute right-2 top-1/2 -translate-y-1/2 text-error font-bold text-sm"
        >
          ✕
        </button>
      {/if}
    </div>
  </label>

  {#if loading}
    <p class="text-xs text-on-surface-muted">Mencari...</p>
  {/if}

  {#if results.length > 0}
    <ul
      class="pixel-card max-h-60 overflow-y-auto divide-y-2 divide-outline-subtle"
    >
      {#each results as r (r.trackId)}
        <li class="flex items-center gap-2 p-2 hover:bg-surface-muted">
          <button
            type="button"
            onclick={() => pick(r)}
            class="flex items-center gap-3 flex-1 text-left min-w-0"
          >
            {#if r.cover}
              <img
                src={r.cover}
                alt=""
                class="w-10 h-10 border-2 border-outline shrink-0"
              />
            {/if}
            <div class="min-w-0">
              <p class="text-sm font-semibold truncate">{r.title}</p>
              <p class="text-xs text-on-surface-muted truncate">{r.artist}</p>
            </div>
          </button>

          {#if r.previewUrl}
            <button
              type="button"
              onclick={(e) => preview(r, e)}
              class="shrink-0 w-8 h-8 pixel-btn p-0 flex items-center justify-center text-xs"
              aria-label="Preview"
            >
              {audioManager.currentId === r.trackId ? "❚❚" : "▶"}
            </button>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}

  {#if selected}
    <div class="pixel-card flex items-center gap-3 p-2 bg-surface-muted">
      {#if selected.cover}
        <img
          src={selected.cover}
          alt=""
          class="w-12 h-12 border-2 border-outline shrink-0"
        />
      {/if}
      <div class="min-w-0">
        <p class="text-sm font-semibold truncate">{selected.title}</p>
        <p class="text-xs text-on-surface-muted truncate">{selected.artist}</p>
      </div>
    </div>
  {/if}

  <input type="hidden" name="song_title" value={selected?.title ?? ""} />
  <input type="hidden" name="song_artist" value={selected?.artist ?? ""} />
  <input type="hidden" name="song_cover_url" value={selected?.cover ?? ""} />
  <input
    type="hidden"
    name="song_preview_url"
    value={selected?.previewUrl ?? ""}
  />
</div>
