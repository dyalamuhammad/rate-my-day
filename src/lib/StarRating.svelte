<script>
  let { value = $bindable(0), name = "rating" } = $props();
</script>

<div
  class="flex items-center gap-1"
  role="radiogroup"
  aria-label="Pilih rating"
>
  {#each [1, 2, 3, 4, 5] as n}
    <button
      type="button"
      onclick={() => (value = n)}
      class="w-9 h-9 pixel-btn text-lg font-bold flex items-center justify-center
        {n <= value
        ? 'bg-secondary text-on-secondary'
        : 'bg-surface text-on-surface'}"
      aria-label="{n} bintang"
      aria-pressed={n <= value}
    >
      {n <= value ? "★" : "☆"}
    </button>
  {/each}
  <input type="hidden" {name} {value} />
</div>
