<script>
  let { judul, sub = '' } = $props()
</script>

<header class="judul">
  <h1>{judul}</h1>
  {#if sub}<p>{sub}</p>{/if}
</header>

<style>
  .judul {
    margin-bottom: 24px;
  }
  h1 {
    font-size: 28px;
    letter-spacing: -0.01em;
  }
  p {
    color: var(--teks-redup);
    margin-top: 4px;
  }
</style>