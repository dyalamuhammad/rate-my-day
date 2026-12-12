<script>
  import { enhance } from "$app/forms";
  import { supabase } from "#lib/supabaseClient.js";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import MusicSearch from "#lib/MusicSearch.svelte";
  import SongCard from "#lib/SongCard.svelte";

  let { data, form } = $props();

  let selectedMood = $state(data.mood ?? "");
  let selectedRating = $state(data.minRating ?? 0);

  function applyFilter() {
    const params = new URLSearchParams();
    if (selectedMood) params.set("mood", selectedMood);
    if (selectedRating) params.set("rating", selectedRating);
    goto(`/?${params.toString()}`, { reset: false });
  }

  function resetFilter() {
    selectedMood = "";
    selectedRating = 0;
    goto("/", { reset: false });
  }
  let posts = $state(data.posts ?? []);
  $effect(() => {
    posts = data.posts ?? [];
  });
  let user = $derived(data.user);
  let submitting = $state(false);

  onMount(() => {
    loading = false;
    const channel = supabase
      .channel("vibe_feed")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "vibe_posts" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            posts = [payload.new, ...posts];
          } else if (payload.eventType === "DELETE") {
            posts = posts.filter((p) => p.id !== payload.old.id);
          } else if (payload.eventType === "UPDATE") {
            posts = posts.map((p) =>
              p.id === payload.new.id ? payload.new : p,
            );
          }
        },
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  });
  let editingId = $state(null);
  let loading = $state(true);
</script>

<div class="max-w-2xl mx-auto p-4 space-y-6">
  <h1 class="text-2xl font-bold">Vibe — Rate My Day</h1>
  <div class="flex gap-2 items-center text-sm">
    <select
      bind:value={selectedMood}
      onchange={applyFilter}
      class="border p-2 rounded"
    >
      <option value="">Semua mood</option>
      <option value="happy">Happy</option>
      <option value="capek">Capek</option>
      <option value="produktif">Produktif</option>
      <option value="biasa">Biasa</option>
    </select>

    <select
      bind:value={selectedRating}
      onchange={applyFilter}
      class="border p-2 rounded"
    >
      <option value={0}>Semua rating</option>
      <option value={5}>⭐⭐⭐⭐⭐</option>
      <option value={4}>⭐⭐⭐⭐+</option>
      <option value={3}>⭐⭐⭐+</option>
    </select>

    {#if selectedMood || selectedRating}
      <button onclick={resetFilter} class="text-red-500 underline">
        Reset
      </button>
    {/if}
  </div>
  {#if user}
    <form
      method="POST"
      action="?/create"
      use:enhance={() => {
        submitting = true;
        return async ({ update }) => {
          await update();
          submitting = false;
        };
      }}
      class="space-y-3 border p-4 rounded"
    >
      {#if form?.message}
        <p class="text-red-500 text-sm">{form.message}</p>
      {/if}

      <select name="mood" class="w-full border p-2 rounded" required>
        <option value="">Pilih mood</option>
        <option value="happy">Happy</option>
        <option value="capek">Capek</option>
        <option value="produktif">Produktif</option>
        <option value="biasa">Biasa</option>
      </select>
      <input
        name="highlight"
        placeholder="Highlight hari ini"
        class="w-full border p-2 rounded"
        required
      />
      <MusicSearch />
      <select name="rating" class="w-full border p-2 rounded">
        <option value="5">⭐⭐⭐⭐⭐</option>
        <option value="4">⭐⭐⭐⭐</option>
        <option value="3">⭐⭐⭐</option>
        <option value="2">⭐⭐</option>
        <option value="1">⭐</option>
      </select>
      <button
        disabled={submitting}
        class="bg-black text-white px-4 py-2 rounded disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitting ? "Posting..." : "Post"}
      </button>
    </form>
  {:else}
    <p class="text-sm text-gray-500">Login untuk posting.</p>
  {/if}

  <div class="space-y-3">
    {#if loading}
      <p class="text-sm text-gray-500">Memuat feed...</p>
    {:else if posts.length === 0}
      <p class="text-sm text-gray-500">
        Belum ada vibe hari ini. Jadi yang pertama!
      </p>
    {:else}
      {#each posts as post (post.id)}
        <div
          class="border p-4 rounded{user && post.user_id === user.id
            ? 'border-black'
            : ''}"
        >
          <div class="flex justify-between text-sm text-gray-500">
            <span>{post.mood} · {"⭐".repeat(post.rating ?? 0)}</span>
            <span>{new Date(post.created_at).toLocaleString("id-ID")}</span>
          </div>
          {#if user && post.user_id === user.id}
            <div class="flex gap-2 mt-2 text-xs">
              <button
                onclick={() =>
                  (editingId = editingId === post.id ? null : post.id)}
                class="text-blue-500 hover:underline"
              >
                {editingId === post.id ? "Batal" : "Edit"}
              </button>
              <form
                method="POST"
                action="?/delete"
                use:enhance={() => {
                  return async ({ update }) => {
                    await update({ invalidateAll: true });
                  };
                }}
                onsubmit={(e) => {
                  if (!confirm("Hapus post ini?")) e.preventDefault();
                }}
              >
                <input type="hidden" name="id" value={post.id} />
                <button class="text-red-500 hover:underline">Hapus</button>
              </form>
            </div>

            {#if editingId === post.id}
              <form
                method="POST"
                action="?/update"
                use:enhance={() => {
                  return async ({ update }) => {
                    await update({ reset: false, invalidateAll: true });
                    editingId = null;
                  };
                }}
                class="mt-2 space-y-2"
              >
                <input type="hidden" name="id" value={post.id} />
                <select name="mood" class="w-full border p-1 rounded text-sm">
                  {#each ["happy", "capek", "produktif", "biasa"] as m}
                    <option value={m} selected={post.mood === m}>{m}</option>
                  {/each}
                </select>
                <input
                  name="highlight"
                  value={post.highlight}
                  class="w-full border p-1 rounded text-sm"
                />
                <MusicSearch
                  initial={post.song_title
                    ? {
                        title: post.song_title,
                        artist: post.song_artist,
                        cover: post.song_cover_url,
                        previewUrl: post.song_preview_url,
                      }
                    : null}
                />
                <select name="rating" class="w-full border p-1 rounded text-sm">
                  {#each [5, 4, 3, 2, 1] as r}
                    <option value={r} selected={post.rating === r}>
                      {"⭐".repeat(r)}
                    </option>
                  {/each}
                </select>
                <button class="bg-black text-white px-3 py-1 rounded text-xs">
                  Simpan
                </button>
              </form>
            {/if}
          {/if}
          <p class="mt-1">{post.highlight}</p>
          {#if post.song_title}
            <SongCard
              id={post.id}
              title={post.song_title}
              artist={post.song_artist}
              cover={post.song_cover_url}
              previewUrl={post.song_preview_url}
            />
          {:else if post.song}
            <p class="text-sm text-gray-600">🎵 {post.song}</p>
          {/if}
        </div>
      {/each}
    {/if}
  </div>
</div>
