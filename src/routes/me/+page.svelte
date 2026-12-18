<script>
  import { enhance } from "$app/forms";
  import SongCard from "#lib/SongCard.svelte";

  let { data } = $props();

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
  <div class="flex justify-between items-start gap-4">
    <div>
      <h1 class="text-2xl font-extrabold tracking-tight">My Vibe</h1>
      <p class="text-sm text-on-surface-muted">{data.name}</p>
    </div>
    <form method="POST" action="/logout" use:enhance>
      <button class="pixel-btn pixel-btn-secondary text-xs px-3 py-1">
        Logout
      </button>
    </form>
  </div>

  {#if data.posts.length === 0}
    <p class="text-sm text-on-surface-muted">Belum ada post.</p>
  {:else}
    <div class="space-y-4">
      {#each data.posts as post (post.id)}
        <div class="pixel-card-owner p-4">
          <div class="flex justify-between text-sm text-on-surface-muted mb-2">
            <div class="flex items-center gap-2">
              <span
                class="px-2 py-0.5 bg-secondary text-on-secondary text-label-sm font-semibold border-2 border-outline"
              >
                {post.mood}
              </span>
              <span class="text-secondary tracking-tight text-sm">
                {"★".repeat(post.rating ?? 0)}<span class="text-outline-subtle">
                  {"★".repeat(5 - (post.rating ?? 0))}
                </span>
              </span>
            </div>
            <span class="tabular-nums text-label-sm">
              {timeAgo(post.created_at)}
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
        </div>
      {/each}
    </div>
  {/if}

  <a href="/" class="text-sm underline text-on-surface-muted">
    ← Kembali ke feed
  </a>
</div>
