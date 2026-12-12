<script>
  import { audioManager } from "#lib/audioManager.svelte.js";
  let { onselect = () => {}, initial = null } = $props();

  let results = $state([]);
  let loading = $state(false);
  let selected = $state(initial);
  let query = $state(initial ? `${initial.title} — ${initial.artist}` : "");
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

  function clear() {
    selected = null;
    query = "";
    results = [];
    onselect(null);
  }
  function preview(item, e) {
    e.stopPropagation(); // jangan sampai memicu pick()
    if (!item.previewUrl) return;
    audioManager.play(item.trackId, item.previewUrl);
  }
  function pick(item) {
    audioManager.stop();
    selected = item;
    results = [];
    query = `${item.title} — ${item.artist}`;
    onselect(item);
  }
</script>

<div class="space-y-2">
  <div class="relative">
    <input
      value={query}
      oninput={onInput}
      placeholder="Cari lagu (min 3 huruf)"
      class="w-full border p-2 rounded"
    />
    {#if selected}
      <button
        type="button"
        onclick={clear}
        class="absolute right-2 top-1/2 -translate-y-1/2 text-red-500 text-sm"
      >
        ✕
      </button>
    {/if}
  </div>

  {#if loading}
    <p class="text-xs text-gray-500">Mencari...</p>
  {/if}

  {#if results.length > 0}
    <ul class="border rounded max-h-60 overflow-y-auto divide-y">
      {#each results as r (r.trackId)}
        <li class="flex items-center gap-2 p-2 hover:bg-gray-50">
          <button
            type="button"
            onclick={() => pick(r)}
            class="flex items-center gap-3 flex-1 text-left min-w-0"
          >
            {#if r.cover}
              <img src={r.cover} alt="" class="w-10 h-10 rounded" />
            {/if}
            <div class="min-w-0">
              <p class="text-sm font-medium truncate">{r.title}</p>
              <p class="text-xs text-gray-500 truncate">{r.artist}</p>
            </div>
          </button>

          {#if r.previewUrl}
            <button
              type="button"
              onclick={(e) => preview(r, e)}
              class="shrink-0 w-8 h-8 rounded-full bg-black text-white text-xs flex items-center justify-center"
              aria-label="Preview"
            >
              {#if audioManager.currentId === r.trackId}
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
        </li>
      {/each}
    </ul>
  {/if}

  {#if selected}
    <div class="flex items-center gap-3 border rounded p-2 bg-gray-50">
      {#if selected.cover}
        <img src={selected.cover} alt="" class="w-12 h-12 rounded" />
      {/if}
      <div class="min-w-0">
        <p class="text-sm font-medium truncate">{selected.title}</p>
        <p class="text-xs text-gray-500 truncate">{selected.artist}</p>
      </div>
    </div>
  {/if}

  <!-- hidden fields supaya ikut terkirim ke form action -->
  <input type="hidden" name="song_title" value={selected?.title ?? ""} />
  <input type="hidden" name="song_artist" value={selected?.artist ?? ""} />
  <input type="hidden" name="song_cover_url" value={selected?.cover ?? ""} />
  <input
    type="hidden"
    name="song_preview_url"
    value={selected?.previewUrl ?? ""}
  />
</div>
