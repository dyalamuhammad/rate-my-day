<script>
  import { enhance } from "$app/forms";
  let { form } = $props();
</script>

<div
  class="min-h-screen w-full flex flex-col items-center justify-center p-4 bg-surface"
>
  <main class="w-full max-w-[420px] flex flex-col items-center gap-4">
    <section
      class="pixel-card bg-surface-card text-on-surface-card w-full p-6 flex flex-col items-center text-center gap-6"
    >
      <header class="flex flex-col items-center gap-2">
        <div
          class="bg-secondary text-on-secondary border-2 border-outline px-3 py-1"
        >
          <span
            class="text-xs font-semibold uppercase tracking-wider tabular-nums"
          >
            DAILY MOOD LOG
          </span>
        </div>
        <h1
          class="text-4xl md:text-5xl font-extrabold tracking-tight text-on-surface-card"
        >
          Vibe
        </h1>
        <p class="text-xl font-bold text-on-surface-muted">Rate My Day</p>
      </header>

      {#if form?.message}
        <p class="text-error text-sm font-semibold w-full">{form.message}</p>
      {/if}

      <form method="POST" use:enhance class="w-full">
        <button
          class="pixel-btn bg-primary text-on-primary w-full px-6 py-3 inline-flex items-center justify-center gap-3"
        >
          <svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#1A1A1A"
              d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
            ></path>
          </svg>
          <span class="text-sm font-bold">Lanjut dengan Google</span>
        </button>
      </form>

      <footer class="pt-2 border-t-2 border-outline-subtle w-full">
        <a
          href="/"
          class="text-xs font-semibold text-on-surface-muted hover:text-on-surface underline underline-offset-4 inline-flex items-center gap-1"
        >
          ← Kembali ke feed
        </a>
      </footer>
    </section>
  </main>
</div>
