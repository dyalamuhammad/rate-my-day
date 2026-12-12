<script>
  import SongCard from "#lib/SongCard.svelte";

  let { data } = $props();
</script>

<div class="max-w-2xl mx-auto p-4 space-y-6">
  <div class="flex justify-between items-center">
    <div>
      <h1 class="text-2xl font-bold">My Vibe</h1>
      <p class="text-sm text-gray-500">{data.email}</p>
    </div>
  </div>

  <div class="space-y-3">
    {#each data.posts as post (post.id)}
      <div class="border p-4 rounded">
        <div class="flex justify-between text-sm text-gray-500">
          <span>{post.mood} · {"⭐".repeat(post.rating ?? 0)}</span>
          <span>{new Date(post.created_at).toLocaleDateString("id-ID")}</span>
        </div>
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
    {:else}
      <p class="text-sm text-gray-500">Belum ada post.</p>
    {/each}
  </div>

  <a href="/" class="text-sm underline">← Kembali ke feed</a>
</div>
