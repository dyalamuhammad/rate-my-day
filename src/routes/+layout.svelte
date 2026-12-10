<script>
  import '../app.css';
  let { data, children } = $props();
</script>

<nav class="border-b bg-white">
  <div class="max-w-2xl mx-auto p-4 flex justify-between items-center">
    <a href="/" class="font-bold">Vibe</a>
    <div class="flex gap-4 text-sm items-center">
      {#if data.user}
        <a href="/me" class="hover:underline">{data.user.email}</a>
        <form method="POST" action="/logout">
          <button class="text-red-500 hover:underline">Logout</button>
        </form>
      {:else}
        <a href="/login" class="hover:underline">Login</a>
        <a href="/register" class="hover:underline">Register</a>
      {/if}
    </div>
  </div>
</nav>

<main>
  {@render children()}
</main>