<script>
  import Logo from './Logo.svelte'

  let { onMasukGoogle, onKembali, ditolak = false } = $props()
</script>

<div class="login">
  <section class="kiri">
    <div class="form">
      <Logo />
      <h1>Selamat datang</h1>
      <p class="redup">Masuk dengan akun UNIDA untuk melanjutkan.</p>

      {#if ditolak}
        <p class="galat">
          Akses ditolak: hanya email mahasiswa UNIDA yang bisa masuk.
        </p>
      {/if}

      <button class="tombol tombol-polos lebar" onclick={onMasukGoogle}>
        Masuk dengan Google
      </button>
      <button class="kembali" onclick={onKembali}>← Kembali ke beranda</button>
    </div>
  </section>

  <section class="kanan">
    <h2>Asrama nyaman dimulai dari laporan yang cepat ditangani.</h2>
  </section>
</div>

<style>
  .login {
    display: flex;
    flex-wrap: wrap;
    min-height: 100vh;
  }
  .kiri {
    flex: 1;
    min-width: 320px;
    background: #fff;
    padding: 56px;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .form {
    max-width: 400px;
    width: 100%;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  h1 {
    margin-top: 28px;
    font-size: 32px;
    letter-spacing: -0.01em;
  }
  .redup {
    color: var(--teks-redup);
    margin-bottom: 12px;
  }
  .galat {
    background: #fde8e8;
    color: #9b1c1c;
    padding: 10px 14px;
    border-radius: 10px;
    font-size: 14px;
  }
  .lebar {
    width: 100%;
  }
  .kembali {
    border: 0;
    background: transparent;
    color: var(--teks-redup);
    font-weight: 600;
    margin-top: 8px;
  }
  .kanan {
    flex: 1;
    min-width: 320px;
    background: var(--gradasi);
    color: #fff;
    padding: 56px;
    display: flex;
    align-items: center;
  }
  h2 {
    font-size: clamp(28px, 3.4vw, 40px);
    line-height: 1.2;
    letter-spacing: -0.01em;
    max-width: 420px;
  }
</style>