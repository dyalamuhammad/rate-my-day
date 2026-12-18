<script>
  import { enhance } from "$app/forms";
  import { supabase } from "#lib/supabaseClient.js";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import MusicSearch from "#lib/MusicSearch.svelte";
  import SongCard from "#lib/SongCard.svelte";
  import StarRating from "#lib/StarRating.svelte";

  let { data, form } = $props();

  let posts = $state(data.posts ?? []);
  let user = $derived(data.user);
  let submitting = $state(false);
  let editingId = $state(null);
  let loading = $state(true);
  let selectedMood = $state(data.mood ?? "");
  let selectedRating = $state(data.minRating ?? 0);
  let newRating = $state(5);
  let editRating = $state({});

  $effect(() => {
    posts = data.posts ?? [];
  });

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

  function timeAgo(dateStr) {
    const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
    if (diff < 60) return "Baru saja";
    if (diff < 3600) return `${Math.floor(diff / 60)}m lalu`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}j lalu`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}h lalu`;
    return new Date(dateStr).toLocaleDateString("id-ID");
  }
</script>

<div class="max-w-[640px] mx-auto px-4 py-6 space-y-6">
  <h1 class="text-3xl font-extrabold tracking-tight">Vibe</h1>

  <!-- Filter bar -->
  <div class="flex gap-2 items-center text-sm">
    <select
      bind:value={selectedMood}
      onchange={applyFilter}
      class="pixel-input pixel-select w-auto"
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
      class="pixel-input w-auto"
    >
      <option value={0}>Semua rating</option>
      <option value={5}>⭐⭐⭐⭐⭐</option>
      <option value={4}>⭐⭐⭐⭐+</option>
      <option value={3}>⭐⭐⭐+</option>
    </select>

    {#if selectedMood || selectedRating}
      <button
        onclick={resetFilter}
        class="text-error font-semibold underline text-xs"
      >
        Reset
      </button>
    {/if}
  </div>

  <!-- Composer -->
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
      class="pixel-card p-4 space-y-3"
    >
      <div class="flex items-center justify-between gap-sm">
        <h2 class="text-title-md font-bold">Gimana harimu?</h2>
        <span class="text-label-sm text-on-surface-muted">Rate My Day</span>
      </div>

      {#if form?.message}
        <p class="text-error text-sm font-semibold">{form.message}</p>
      {/if}

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label class="flex flex-col gap-xs">
          <span class="font-label text-label-sm font-semibold">Mood</span>
          <select name="mood" class="pixel-input" required>
            <option value="">Pilih mood</option>
            <option value="happy">happy</option>
            <option value="capek">capek</option>
            <option value="produktif">produktif</option>
            <option value="biasa">biasa</option>
          </select>
        </label>

        <div class="flex flex-col gap-xs">
          <span class="font-label text-label-sm font-semibold">
            Rating (1-5)
          </span>
          <StarRating bind:value={newRating} name="rating" />
        </div>
      </div>

      <label class="flex flex-col gap-xs">
        <span class="font-label text-label-sm font-semibold">
          Highlight hari ini
        </span>
        <input
          name="highlight"
          placeholder="Ceritain satu hal seru atau random hari ini..."
          class="pixel-input"
          required
        />
      </label>

      <MusicSearch />

      <button disabled={submitting} class="pixel-btn w-full">
        {submitting ? "Posting..." : "Post"}
      </button>
    </form>
  {:else}
    <p class="text-sm text-on-surface-muted">
      <a href="/login" class="underline font-semibold">Login</a> untuk posting.
    </p>
  {/if}

  <!-- Feed -->
  {#if loading}
    <p class="text-sm text-on-surface-muted">Memuat feed...</p>
  {:else if posts.length === 0}
    <div class="pixel-card p-6 text-center space-y-2">
      <p class="text-2xl">✦</p>
      <p class="text-sm text-on-surface-muted">
        Belum ada vibe hari ini. Jadi yang pertama!
      </p>
    </div>
  {:else}
    <div class="space-y-4">
      {#each posts as post (post.id)}
        <div
          class={user && post.user_id === user.id
            ? "pixel-card-owner p-4"
            : "pixel-card p-4"}
        >
          {#if editingId === post.id}
            <div class="flex items-center gap-2 mb-3">
              <span
                class="px-2 py-0.5 bg-secondary uppercase text-on-primary text-label-sm font-semibold border-2 border-outline"
              >
                Mode edit
              </span>
            </div>

            <form
              method="POST"
              action="?/update"
              use:enhance={() => {
                return async ({ update }) => {
                  await update({ reset: false, invalidateAll: true });
                  editingId = null;
                };
              }}
              class="space-y-3"
            >
              <input type="hidden" name="id" value={post.id} />

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label class="flex flex-col gap-xs">
                  <span class="font-label text-label-sm font-semibold">
                    Mood
                  </span>
                  <select name="mood" class="pixel-input text-sm">
                    {#each ["happy", "capek", "produktif", "biasa"] as m}
                      <option value={m} selected={post.mood === m}>{m}</option>
                    {/each}
                  </select>
                </label>

                <div class="flex flex-col gap-xs">
                  <span class="font-label text-label-sm font-semibold">
                    Rating (1-5)
                  </span>
                  <StarRating bind:value={editRating[post.id]} name="rating" />
                </div>
              </div>

              <label class="flex flex-col gap-xs">
                <span class="font-label text-label-sm font-semibold">
                  Highlight hari ini
                </span>
                <input
                  name="highlight"
                  value={post.highlight}
                  class="pixel-input text-sm"
                />
              </label>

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

              <div class="flex gap-2">
                <button class="pixel-btn flex-1 text-sm">Simpan</button>
                <button
                  type="button"
                  onclick={() => (editingId = null)}
                  class="pixel-btn pixel-btn-secondary flex-1 text-sm"
                >
                  Batal
                </button>
              </div>
            </form>
          {:else}
            <div
              class="flex justify-between text-sm text-on-surface-muted mb-2"
            >
              <div class="flex items-center gap-2">
                <span
                  class="px-2 py-0.5 bg-secondary text-on-secondary text-label-sm font-semibold border-2 border-outline"
                >
                  {post.mood}
                </span>
                <span class="text-secondary tracking-tight text-sm">
                  {"★".repeat(post.rating ?? 0)}<span
                    class="text-outline-subtle"
                  >
                    {"★".repeat(5 - (post.rating ?? 0))}
                  </span>
                </span>
              </div>
              <span class="tabular-nums text-label-sm">
                {post.user_name ?? "User"} • {timeAgo(post.created_at)}
              </span>
            </div>

            <p class="mt-2">{post.highlight}</p>

            {#if post.song_title}
              <SongCard
                id={post.id}
                title={post.song_title}
                artist={post.song_artist}
                cover={post.song_cover_url}
                previewUrl={post.song_preview_url}
              />
            {:else if post.song}
              <p class="text-sm text-on-surface-muted mt-2">🎵 {post.song}</p>
            {/if}

            {#if user && post.user_id === user.id}
              <div class="flex gap-2 mt-3 text-xs">
                <button
                  onclick={() => {
                    editingId = editingId === post.id ? null : post.id;
                    if (editingId === post.id)
                      editRating = {
                        ...editRating,
                        [post.id]: post.rating ?? 5,
                      };
                  }}
                  class="pixel-btn pixel-btn-secondary px-2 py-1 text-xs"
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
                  <button class="pixel-btn pixel-btn-danger px-2 py-1 text-xs">
                    Hapus
                  </button>
                </form>
              </div>
            {/if}
          {/if}
        </div>
      {/each}
    </div>
  {/if}
</div>
