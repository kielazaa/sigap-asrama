<script>
  import Logo from './Logo.svelte'

  let { onLogin, onMasukGoogle } = $props()

  const fitur = [
    {
      judul: 'Lapor cepat',
      isi: 'Pilih jenis, benda, dan lokasi dari daftar. Tinggal isi kamar dan jumlah.',
      ikon: 'M12 5v14M5 12h14'
    },
    {
      judul: 'Pantau status',
      isi: 'Menunggu, diproses, selesai. Semua terlihat jelas di satu halaman.',
      ikon: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01'
    },
    {
      judul: 'Tanpa laporan ganda',
      isi: 'Laporan yang sama otomatis ditunda, jadi petugas tidak kebanjiran.',
      ikon: 'M5 12.5l4.5 4.5L19 7.5'
    }
  ]

  const langkah = [
    { no: '01', judul: 'Masuk', isi: 'Login dengan akun Google email UNIDA.' },
    { no: '02', judul: 'Laporkan', isi: 'Isi form singkat, foto boleh dilewati.' },
    { no: '03', judul: 'Pantau', isi: 'Lihat status sampai perbaikan selesai.' }
  ]
</script>

<div class="halaman">
  <nav class="navbar">
    <div class="isi navbar-isi">
      <div class="instansi">
        <img
          class="logo-unida"
                    src={`${import.meta.env.BASE_URL}logo-unida.png`}
          alt="Logo UNIDA Gontor"
          onerror={(e) => (e.currentTarget.style.display = 'none')}
        />
        <div class="nama-instansi">
          <b>Bagian Pembangunan</b>
          <span>Universitas Darussalam Gontor</span>
        </div>
      </div>
      <button class="tombol tombol-polos kecil" onclick={onLogin}>Masuk</button>
    </div>
  </nav>
  <div class="isi">
    <header class="hero">
      <div class="teks-hero">
        <div class="produk"><Logo /></div>
        <span class="lencana">Khusus warga UNIDA</span>
        <h1>Lapor kerusakan asrama, <span class="warna">tanpa ribet.</span></h1>
        <p class="deskripsi">
          Kirim laporan dalam hitungan detik, pantau statusnya, dan biarkan petugas
          menanganinya secara teratur.
        </p>
        <div class="aksi">
          <button class="tombol tombol-utama bayangan" onclick={onMasukGoogle}>
            Masuk dengan Google
          </button>
          <a class="tombol tombol-polos" href="#cara">Lihat cara kerja</a>
        </div>
      </div>
    </header>

    <section class="fitur">
      {#each fitur as f}
        <div class="kartu fitur-item">
          <span class="ikon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d={f.ikon} />
            </svg>
          </span>
          <h3>{f.judul}</h3>
          <p class="redup">{f.isi}</p>
        </div>
      {/each}
    </section>

    <section id="cara" class="cara">
      <h2>Cara kerjanya</h2>
      <div class="langkah">
        {#each langkah as l}
          <div class="langkah-item">
            <div class="nomor">{l.no}</div>
            <h3>{l.judul}</h3>
            <p class="redup">{l.isi}</p>
          </div>
        {/each}
      </div>
    </section>
  </div>

  <footer class="footer">
    <div class="isi">
      <div class="footer-grid">
        <div class="footer-kolom footer-brand">
          <h4>SiGap Asrama</h4>
          <p>
            Sistem Informasi Gangguan Asrama dan Perbaikan. Dikelola oleh Bagian
            Pembangunan, Universitas Darussalam Gontor.
          </p>
        </div>

        <div class="footer-kolom">
          <h4>Alamat</h4>
          <p>
            Universitas Darussalam Gontor<br />
            Jl. Raya Ngawi–Solo,
            Desa Sambirejo, Kec. Mantingan, Kab. Ngawi
            Jawa Timur 63281, Indonesia
          </p>
        </div>

        <div class="footer-kolom">
          <h4>Kontak</h4>
          <p>
            Telepon: 0351-673260<br />
            Email: bsdm@unida.gontor.ac.id
          </p>
        </div>

        <div class="footer-kolom">
          <h4>Tautan</h4>
          <a href="https://unida.gontor.ac.id" target="_blank" rel="noreferrer">
            Website UNIDA Gontor
          </a>
          <a href="#cara">Cara kerja</a>
          <button class="tautan" onclick={onLogin}>Masuk</button>
        </div>
      </div>

      <div class="footer-bawah">
        © 2026 Bagian Pembangunan, Universitas Darussalam Gontor. Hak cipta dilindungi.
      </div>
    </div>
  </footer>
</div>

<style>
  .halaman {
    min-height: 100vh;
    background: linear-gradient(180deg, #f1f7ff 0, #fff 520px);
  }
  .isi {
    max-width: 1160px;
    margin: 0 auto;
    padding: 0 28px;
  }
    .navbar {
    position: sticky;
    top: 0;
    z-index: 50;
    background: #0f2a3d;
    color: #fff;
  }
  .navbar-isi {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 12px;
    padding-bottom: 12px;
  }
    .navbar .nama-instansi span {
    color: rgba(255, 255, 255, 0.75);
  }
  .kecil {
    padding: 10px 22px;
    min-height: 40px;
  }
  .instansi {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .logo-unida {
    height: 44px;
    width: auto;
    background: #fff;
    border-radius: 20px;
    padding: 4px;
  }
  .nama-instansi {
    display: flex;
    flex-direction: column;
    line-height: 1.25;
    font-size: 14px;
  }
  .nama-instansi span {
    color: var(--teks-redup);
    font-size: 12px;
  }
  .hero {
    display: flex;
    justify-content: center;
    text-align: center;
    padding: 72px 0 96px;
  }
  .teks-hero {
    max-width: 720px;
  }
  .produk {
    display: flex;
    justify-content: center;
    margin-bottom: 28px;
  }
  .lencana {
    display: inline-block;
    padding: 6px 14px;
    border-radius: 99px;
    background: #e8f1ff;
    color: var(--biru);
    font-size: 13px;
    font-weight: 700;
  }
  h1 {
    font-size: clamp(36px, 5vw, 56px);
    line-height: 1.08;
    letter-spacing: -0.02em;
    margin: 20px 0 18px;
    font-weight: 800;
  }
  .warna {
    background: var(--gradasi);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
  .deskripsi {
    font-size: 18px;
    line-height: 1.6;
    color: var(--teks-redup);
    margin: 0 auto 32px;
    max-width: 520px;
  }
  .aksi {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    justify-content: center;
  }
  a.tombol {
    display: inline-flex;
    align-items: center;
    text-decoration: none;
  }
  .bayangan {
    box-shadow: 0 10px 24px rgba(30, 95, 208, 0.28);
  }
  .kartu {
    background: #fff;
    border: 1px solid var(--garis);
    border-radius: 18px;
    padding: 24px;
  }
  .redup {
    color: var(--teks-redup);
  }
  .fitur {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    padding-bottom: 88px;
  }
  .fitur-item {
    flex: 1;
    min-width: 240px;
  }
  .ikon {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    background: #e8f1ff;
    color: var(--biru);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .fitur-item h3 {
    margin: 18px 0 8px;
    font-size: 18px;
  }
  .fitur-item p {
    line-height: 1.6;
    font-size: 15px;
  }
  .cara {
    padding-bottom: 96px;
    scroll-margin-top: 90px;
  }
  .cara h2 {
    font-size: 32px;
    margin-bottom: 36px;
    letter-spacing: -0.01em;
  }
  .langkah {
    display: flex;
    flex-wrap: wrap;
    gap: 32px;
  }
  .langkah-item {
    flex: 1;
    min-width: 220px;
  }
  .nomor {
    font-size: 44px;
    font-weight: 800;
    background: var(--gradasi);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
  .langkah-item h3 {
    margin: 6px 0;
    font-size: 18px;
  }
  .langkah-item p {
    line-height: 1.6;
    font-size: 15px;
  }

  /* Footer */
  .footer {
    background: #0f2a3d;
    color: #fff;
    padding: 56px 0 24px;
  }
  .footer-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 40px;
    padding-bottom: 40px;
  }
  .footer-kolom {
    flex: 1;
    min-width: 200px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .footer-brand {
    flex: 1.5;
    min-width: 260px;
  }
  .footer h4 {
    margin: 0 0 4px;
    font-size: 15px;
  }
  .footer p,
  .footer a,
  .tautan {
    color: rgba(255, 255, 255, 0.78);
    font-size: 14px;
    line-height: 1.7;
    text-decoration: none;
  }
  .footer a:hover,
  .tautan:hover {
    color: #fff;
  }
  .tautan {
    border: 0;
    background: transparent;
    padding: 0;
    text-align: left;
    font-weight: 400;
  }
  .footer-bawah {
    border-top: 1px solid rgba(255, 255, 255, 0.15);
    padding-top: 20px;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.65);
  }
</style>