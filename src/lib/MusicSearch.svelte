<script>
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

  function pick(item) {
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
        <li>
          <button
            type="button"
            onclick={() => pick(r)}
            class="w-full flex items-center gap-3 p-2 hover:bg-gray-50 text-left"
          >
            {#if r.cover}
              <img src={r.cover} alt="" class="w-10 h-10 rounded" />
            {/if}
            <div class="min-w-0">
              <p class="text-sm font-medium truncate">{r.title}</p>
              <p class="text-xs text-gray-500 truncate">{r.artist}</p>
            </div>
          </button>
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
