<script>
  import { supabase } from './supabase.js'
  import { daftarJenis, daftarBenda, daftarRayon } from './pilihan.js'

  let { email, onTerkirim } = $props()

  let jenis = $state('Rusak')
  let benda = $state('Lampu')
  let tanggalRusak = $state('')
  let rayon = $state('GB UP A')
  let kamar = $state('')
  let jumlah = $state(1)

  let pesan = $state('')
  let berhasil = $state(false)
  let sedangKirim = $state(false)
  let foto = $state(null)
  let inputFoto

  async function kirim(event) {
    event.preventDefault()
    pesan = ''
    berhasil = false
    sedangKirim = true

    let pathFoto = null

    if (foto) {
      if (foto.size > 2 * 1024 * 1024) {
        pesan = 'Ukuran foto maksimal 2 MB.'
        sedangKirim = false
        return
      }

      const { data: dataUser } = await supabase.auth.getUser()
      const ekstensi = foto.name.split('.').pop().toLowerCase()
      pathFoto = `${dataUser.user.id}/${crypto.randomUUID()}.${ekstensi}`

      const { error: errorFoto } = await supabase.storage
        .from('foto-laporan')
        .upload(pathFoto, foto)

      if (errorFoto) {
        pesan = 'Gagal mengunggah foto: ' + errorFoto.message
        sedangKirim = false
        return
      }
    }

    const { error } = await supabase.from('laporan').insert({
      email_pelapor: email,
      jenis,
      benda,
      jumlah: Number(jumlah),
      tanggal_rusak: tanggalRusak,
      rayon,
      kamar: kamar.trim(),
      foto_url: pathFoto
    })

    sedangKirim = false

    if (error) {
      pesan = 'Gagal mengirim: ' + error.message
    } else {
      pesan = 'Laporan terkirim'
      berhasil = true
      onTerkirim?.()
      kamar = ''
      jumlah = 1
      tanggalRusak = ''
      foto = null
      if (inputFoto) inputFoto.value = ''
    }
  }
</script>

<form onsubmit={kirim}>
  <div class="grid">
    <label>Jenis laporan
      <select bind:value={jenis}>
        {#each daftarJenis as j}<option>{j}</option>{/each}
      </select>
    </label>

    <label>Nama benda
      <select bind:value={benda}>
        {#each daftarBenda as b}<option>{b}</option>{/each}
      </select>
    </label>

    <label>Rayon
      <select bind:value={rayon}>
        {#each daftarRayon as r}<option>{r}</option>{/each}
      </select>
    </label>

    <label>Kamar
      <input type="text" bind:value={kamar} placeholder="Contoh: 209 A" required />
    </label>

    <label>Jumlah
      <input type="number" min="1" bind:value={jumlah} required />
    </label>

    <label>Tanggal rusak
      <input type="date" bind:value={tanggalRusak} required />
    </label>
  </div>

  <label class="foto">Foto (opsional)
    <input
      type="file"
      accept="image/png, image/jpeg, image/webp"
      bind:this={inputFoto}
      onchange={(e) => (foto = e.target.files[0] ?? null)}
    />
  </label>

  <div class="bawah">
    <button class="tombol tombol-utama" type="submit" disabled={sedangKirim}>
      {sedangKirim ? 'Mengirim...' : 'Kirim laporan'}
    </button>
    {#if pesan}
      <span class="pesan" class:ok={berhasil}>{pesan}</span>
    {/if}
  </div>
</form>

<style>
  .grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }
  label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 13px;
    font-weight: 600;
  }
  .foto {
    margin-top: 16px;
  }
  .foto input {
    border: 1.5px dashed #b9c8d6;
    background: transparent;
    padding: 16px;
  }
  .bawah {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;
    margin-top: 20px;
  }
  .pesan {
    font-size: 14px;
    color: #9b1c1c;
  }
  .pesan.ok {
    color: var(--hijau);
  }

  @media (max-width: 560px) {
    .grid {
      grid-template-columns: 1fr;
    }
  }
</style>