<script>
  import { onMount } from 'svelte'
  import { supabase } from './supabase.js'
  import { daftarJenis, daftarBenda, daftarRayon } from './pilihan.js'

  let laporan = $state([])
  let memuat = $state(true)
  let pesan = $state('')
  let edit = $state(null)

  let jumlahMenunggu = $derived(laporan.filter((l) => l.status === 'Menunggu').length)
  let jumlahDiproses = $derived(laporan.filter((l) => l.status === 'Diproses').length)
  let jumlahSelesai = $derived(laporan.filter((l) => l.status === 'Selesai').length)
  let jumlahDitunda = $derived(laporan.filter((l) => l.status === 'Ditunda').length)

  // Yang masih jalan di atas (paling lama dulu), Selesai dan Kadaluarsa di bawah
  let urut = $derived(
    [...laporan].sort((a, b) => {
      const akhirA = a.status === 'Selesai' || a.status === 'Kadaluarsa' ? 1 : 0
      const akhirB = b.status === 'Selesai' || b.status === 'Kadaluarsa' ? 1 : 0
      if (akhirA !== akhirB) return akhirA - akhirB
      return new Date(a.created_at) - new Date(b.created_at)
    })
  )

  const kelasChip = {
    Menunggu: 'chip-menunggu',
    Diproses: 'chip-diproses',
    Selesai: 'chip-selesai',
    Ditunda: 'chip-ditunda',
    Kadaluarsa: 'chip-kadaluarsa'
  }

  const catatan = {
    Ditunda: 'Mengikuti laporan yang sama',
    Kadaluarsa: 'Silakan lapor lagi'
  }

  export async function muat() {
    await supabase.rpc('proses_kadaluarsa')
    const { data, error } = await supabase
      .from('laporan')
      .select('*')
      .order('created_at', { ascending: true })

    if (error) {
      pesan = 'Gagal memuat: ' + error.message
    } else {
      laporan = data
      pesan = ''
    }
    memuat = false
  }

  onMount(muat)

  function tanggal(t) {
    return new Date(t).toLocaleDateString('en-GB')
  }

  function tanggalJam(t) {
    return new Date(t).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })
  }

  async function lihatFoto(path) {
    const tabBaru = window.open('', '_blank')
    const { data, error } = await supabase.storage
      .from('foto-laporan')
      .createSignedUrl(path, 60)

    if (error) {
      tabBaru?.close()
      pesan = 'Gagal membuka foto: ' + error.message
    } else if (tabBaru) {
      tabBaru.location.href = data.signedUrl
    } else {
      pesan = 'Popup diblokir browser, izinkan popup untuk localhost.'
    }
  }

  async function hapus(l) {
    if (!confirm('Yakin mau hapus laporan ini?')) return

    const { data, error } = await supabase
      .from('laporan')
      .delete()
      .eq('id', l.id)
      .select()

    if (error) {
      pesan = 'Gagal menghapus: ' + error.message
    } else if (data.length === 0) {
      pesan = 'Laporan tidak bisa dihapus (mungkin sudah diproses).'
    } else {
      pesan = ''
      if (l.foto_url) {
        await supabase.storage.from('foto-laporan').remove([l.foto_url])
      }
    }

    await muat()
  }

  function mulaiEdit(l) {
    edit = { ...l }
  }

  function batalEdit() {
    edit = null
  }

  async function simpanEdit(event) {
    event.preventDefault()

    const { data, error } = await supabase
      .from('laporan')
      .update({
        jenis: edit.jenis,
        benda: edit.benda,
        jumlah: Number(edit.jumlah),
        tanggal_rusak: edit.tanggal_rusak,
        rayon: edit.rayon,
        kamar: edit.kamar.trim()
      })
      .eq('id', edit.id)
      .select()

    if (error) {
      pesan = 'Gagal menyimpan: ' + error.message
    } else if (data.length === 0) {
      pesan = 'Laporan tidak bisa diubah (mungkin sudah diproses).'
    } else {
      pesan = ''
      edit = null
    }

    await muat()
  }
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && batalEdit()} />

<div class="ringkas">
  <div class="ringkas-item"><span class="titik menunggu"></span>Menunggu <b>{jumlahMenunggu}</b></div>
  <div class="ringkas-item"><span class="titik diproses"></span>Diproses <b>{jumlahDiproses}</b></div>
  <div class="ringkas-item"><span class="titik selesai"></span>Selesai <b>{jumlahSelesai}</b></div>
  <div class="ringkas-item"><span class="titik ditunda"></span>Ditunda <b>{jumlahDitunda}</b></div>
</div>

{#if pesan}<p class="galat">{pesan}</p>{/if}

{#if memuat}
  <p class="redup">Memuat...</p>
{:else if laporan.length === 0}
  <div class="kartu kosong">
    <b>Belum ada laporan.</b>
    <p class="redup">Buat laporan lewat menu "Buat laporan" di sidebar.</p>
  </div>
{:else}
  <div class="kartu tabel-kartu">
    <div class="gulir">
      <table>
        <thead>
          <tr>
            <th>Laporan</th>
            <th>Tempat</th>
            <th>Tgl rusak</th>
            <th>Tgl lapor</th>
            <th>Status</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {#each urut as l (l.id)}
            <tr>
              <td>
                <b>{l.benda}</b>
                {#if l.jumlah > 1}<span class="jml">×{l.jumlah}</span>{/if}
                <div class="sub">{l.jenis}</div>
              </td>
              <td>
                {l.rayon}
                <div class="sub">Kamar {l.kamar}</div>
              </td>
              <td>{tanggal(l.tanggal_rusak)}</td>
              <td>{tanggalJam(l.created_at)}</td>
              <td>
                <span class="chip {kelasChip[l.status]}">{l.status}</span>
                {#if catatan[l.status]}<div class="sub">{catatan[l.status]}</div>{/if}
              </td>
              <td>
                <div class="aksi">
                  {#if l.foto_url}
                    <button class="mini" onclick={() => lihatFoto(l.foto_url)}>Foto</button>
                  {/if}
                  {#if l.status === 'Menunggu'}
                    <button class="mini" onclick={() => mulaiEdit(l)}>Edit</button>
                    <button class="mini bahaya" onclick={() => hapus(l)}>Hapus</button>
                  {/if}
                  {#if !l.foto_url && l.status !== 'Menunggu'}
                    <span class="redup">-</span>
                  {/if}
                </div>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
{/if}

{#if edit}
  <div class="latar">
    <div class="jendela" role="dialog" aria-modal="true" aria-labelledby="judul-edit">
      <div class="kepala">
        <h3 id="judul-edit">Edit laporan</h3>
        <button type="button" class="tutup" onclick={batalEdit} aria-label="Tutup">✕</button>
      </div>

      <form onsubmit={simpanEdit}>
        <div class="grid">
          <label>Jenis laporan
            <select bind:value={edit.jenis}>
              {#each daftarJenis as j}<option>{j}</option>{/each}
            </select>
          </label>

          <label>Nama benda
            <select bind:value={edit.benda}>
              {#each daftarBenda as b}<option>{b}</option>{/each}
            </select>
          </label>

          <label>Rayon
            <select bind:value={edit.rayon}>
              {#each daftarRayon as r}<option>{r}</option>{/each}
            </select>
          </label>

          <label>Kamar
            <input type="text" bind:value={edit.kamar} required />
          </label>

          <label>Jumlah
            <input type="number" min="1" bind:value={edit.jumlah} required />
          </label>

          <label>Tanggal rusak
            <input type="date" bind:value={edit.tanggal_rusak} required />
          </label>
        </div>

        <div class="kaki">
          <button type="button" class="tombol tombol-polos" onclick={batalEdit}>Batal</button>
          <button type="submit" class="tombol tombol-utama">Simpan</button>
        </div>
      </form>
    </div>
  </div>
{/if}

<style>
  .ringkas {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 16px;
  }
  .ringkas-item {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #fff;
    border: 1px solid var(--garis);
    border-radius: 999px;
    padding: 8px 16px;
    font-size: 14px;
    font-weight: 600;
    color: var(--teks-redup);
  }
  .ringkas-item b {
    color: var(--teks);
  }
  .titik {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }
  .menunggu {
    background: #e0a100;
  }
  .diproses {
    background: var(--biru);
  }
  .selesai {
    background: var(--hijau);
  }
  .ditunda {
    background: #8a98a5;
  }
  .galat {
    background: #fde8e8;
    color: #9b1c1c;
    padding: 10px 14px;
    border-radius: 10px;
    font-size: 14px;
    margin-bottom: 16px;
  }
  .redup {
    color: var(--teks-redup);
  }
  .kosong {
    text-align: center;
    padding: 48px 24px;
  }
  .tabel-kartu {
    padding: 0;
    overflow: hidden;
  }
  table {
    width: 100%;
    min-width: 760px;
    border-collapse: collapse;
  }
  th {
    text-align: left;
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--teks-redup);
    padding: 14px 16px;
    border-bottom: 1px solid var(--garis);
    background: #fafcfe;
  }
  td {
    padding: 16px;
    border-bottom: 1px solid var(--garis);
    vertical-align: middle;
    font-size: 14px;
  }
  tbody tr:last-child td {
    border-bottom: 0;
  }
  tbody tr:hover {
    background: #f9fbfd;
  }
  .sub {
    color: var(--teks-redup);
    font-size: 12px;
    margin-top: 2px;
  }
  .jml {
    color: var(--teks-redup);
    font-weight: 600;
    margin-left: 4px;
  }
  .aksi {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .mini {
    padding: 6px 12px;
    font-size: 13px;
    border-radius: 8px;
  }
  .mini:hover {
    background: var(--latar);
  }
  .bahaya {
    color: #9b1c1c;
    border-color: #f3c7c7;
  }
  .bahaya:hover {
    background: #fde8e8;
  }

  /* Popup edit */
  .latar {
    position: fixed;
    inset: 0;
    background: rgba(15, 42, 61, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    z-index: 100;
  }
  .jendela {
    background: #fff;
    width: 100%;
    max-width: 480px;
    max-height: 90vh;
    overflow-y: auto;
    border-radius: 18px;
    padding: 24px;
    box-shadow: 0 24px 60px rgba(15, 42, 61, 0.3);
  }
  .kepala {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }
  .kepala h3 {
    font-size: 20px;
  }
  .tutup {
    width: 36px;
    height: 36px;
    padding: 0;
    border: 0;
    background: transparent;
    font-size: 18px;
    color: var(--teks-redup);
  }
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
  .kaki {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 24px;
  }

  @media (max-width: 560px) {
    .grid {
      grid-template-columns: 1fr;
    }
  }
</style>