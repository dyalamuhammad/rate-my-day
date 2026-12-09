<script>
  import { enhance } from '$app/forms';
  import { supabase } from '#lib/supabaseClient.js';
  import { onMount } from 'svelte';

  let { data, form } = $props();

  let posts = $state(data.posts ?? []);
  let user = $derived(data.user);
  let submitting = $state(false);

  onMount(() => {
    const channel = supabase
      .channel('vibe_feed')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'vibe_posts' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            posts = [payload.new, ...posts];
          } else if (payload.eventType === 'DELETE') {
            posts = posts.filter((p) => p.id !== payload.old.id);
          } else if (payload.eventType === 'UPDATE') {
            posts = posts.map((p) => (p.id === payload.new.id ? payload.new : p));
          }
        }
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  });
</script>

<div class="max-w-2xl mx-auto p-4 space-y-6">
  <h1 class="text-2xl font-bold">Vibe — Rate My Day</h1>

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

      <input name="mood" placeholder="Mood hari ini (cth: happy, capek)" class="w-full border p-2 rounded" required />
      <input name="highlight" placeholder="Highlight hari ini" class="w-full border p-2 rounded" required />
      <input name="song" placeholder="Lagu yang lagi diputar (opsional)" class="w-full border p-2 rounded" />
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
  {submitting ? 'Posting...' : 'Post'}
</button>
    </form>
  {:else}
    <p class="text-sm"><a href="/login" class="underline">Login</a> untuk posting.</p>
  {/if}

  <div class="space-y-3">
    {#each posts as post (post.id)}
      <div class="border p-4 rounded">
        <div class="flex justify-between text-sm text-gray-500">
          <span>{post.mood} · {'⭐'.repeat(post.rating ?? 0)}</span>
          <span>{new Date(post.created_at).toLocaleString('id-ID')}</span>
        </div>
        <p class="mt-1">{post.highlight}</p>
        {#if post.song}<p class="text-sm text-gray-600">🎵 {post.song}</p>{/if}
      </div>
    {/each}
  </div>
</div>