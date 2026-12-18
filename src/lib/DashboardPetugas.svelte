<script>
  import { onMount } from 'svelte'
  import { supabase } from './supabase.js'
  import Judul from './Judul.svelte'

  let { halaman = 'dashboard' } = $props()

  const daftarStatus = ['Menunggu', 'Diproses', 'Selesai']

  let laporan = $state([])
  let memuat = $state(true)
  let pesan = $state('')

  // Laporan utama saja (laporan sama yang ditunda digabung ke laporan pertamanya)
  let utama = $derived(laporan.filter((l) => !l.laporan_utama_id))
  let daftarAktif = $derived(
    utama.filter((l) => l.status === 'Menunggu' || l.status === 'Diproses')
  )
  let rekap = $derived(
    utama.filter((l) => l.status === 'Selesai' || l.status === 'Kadaluarsa')
  )

  let jumlahSama = $derived.by(() => {
    const hitung = {}
    for (const l of laporan) {
      if (l.laporan_utama_id) {
        hitung[l.laporan_utama_id] = (hitung[l.laporan_utama_id] ?? 0) + 1
      }
    }
    return hitung
  })

  let jumlahMenunggu = $derived(daftarAktif.filter((l) => l.status === 'Menunggu').length)
  let jumlahDiproses = $derived(daftarAktif.filter((l) => l.status === 'Diproses').length)
  let jumlahSelesai = $derived(rekap.filter((l) => l.status === 'Selesai').length)
  let jumlahKadaluarsa = $derived(rekap.filter((l) => l.status === 'Kadaluarsa').length)
  let jumlahTerlambat = $derived(
    daftarAktif.filter((l) => l.status === 'Menunggu' && hariLewat(l.created_at) > 7).length
  )

  const kelasChip = {
    Menunggu: 'chip-menunggu',
    Diproses: 'chip-diproses',
    Selesai: 'chip-selesai',
    Ditunda: 'chip-ditunda',
    Kadaluarsa: 'chip-kadaluarsa'
  }

  async function muat() {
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

  function hariLewat(t) {
    return (Date.now() - new Date(t).getTime()) / (1000 * 60 * 60 * 24)
  }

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
      pesan = 'Popup diblokir browser. Izinkan popup untuk localhost.'
    }
  }

  async function ubahStatus(id, statusBaru) {
    const { data, error } = await supabase
      .from('laporan')
      .update({ status: statusBaru })
      .eq('id', id)
      .select()

    if (error) {
      pesan = 'Gagal mengubah status: ' + error.message
    } else if (data.length === 0) {
      pesan = 'Status tidak bisa diubah.'
    } else {
      pesan = ''
    }

    await muat()
  }
</script>

{#snippet tabel(data, bisaUbah)}
  <div class="kartu tabel-kartu">
    <div class="gulir">
      <table>
        <thead>
          <tr>
            <th>Laporan</th>
            <th>Tempat</th>
            <th>Tgl rusak</th>
            <th>Tgl lapor</th>
            <th>Pelapor</th>
            <th>Foto</th>
            <th>Status</th>
            {#if bisaUbah}<th>Ubah status</th>{/if}
          </tr>
        </thead>
        <tbody>
          {#each data as l (l.id)}
            <tr>
              <td>
                <b>{l.benda}</b>
                {#if l.jumlah > 1}<span class="jml">×{l.jumlah}</span>{/if}
                <div class="sub">{l.jenis}</div>
                {#if jumlahSama[l.id]}
                  <span class="sama">+{jumlahSama[l.id]} laporan sama</span>
                {/if}
              </td>
              <td>
                {l.rayon}
                <div class="sub">Kamar {l.kamar}</div>
              </td>
              <td>{tanggal(l.tanggal_rusak)}</td>
              <td>
                {tanggalJam(l.created_at)}
                {#if l.status === 'Menunggu' && hariLewat(l.created_at) > 7}
                  <div class="telat">Lewat 7 hari</div>
                {/if}
              </td>
              <td class="email">{l.email_pelapor}</td>
              <td>
                {#if l.foto_url}
                  <button class="mini" onclick={() => lihatFoto(l.foto_url)}>Lihat</button>
                {:else}
                  <span class="redup">-</span>
                {/if}
              </td>
              <td><span class="chip {kelasChip[l.status]}">{l.status}</span></td>
              {#if bisaUbah}
                <td>
                  <select value={l.status} onchange={(e) => ubahStatus(l.id, e.target.value)}>
                    {#each daftarStatus as s}<option>{s}</option>{/each}
                  </select>
                </td>
              {/if}
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
{/snippet}

{#if halaman === 'rekap'}
  <Judul
    judul="Rekapitulasi perbaikan"
    sub="Laporan yang sudah selesai atau kadaluarsa."
  />

  {#if pesan}<p class="galat">{pesan}</p>{/if}

  {#if memuat}
    <p class="redup">Memuat...</p>
  {:else if rekap.length === 0}
    <div class="kartu kosong">
      <b>Belum ada laporan yang selesai.</b>
      <p class="redup">Laporan yang selesai akan muncul di sini.</p>
    </div>
  {:else}
    {@render tabel(rekap, false)}
  {/if}
{:else}
  <Judul judul="Ringkasan laporan" sub="Semua laporan masuk dari seluruh rayon." />

  {#if pesan}<p class="galat">{pesan}</p>{/if}

  {#if jumlahTerlambat > 0}
    <div class="reminder">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4" />
      </svg>
      <span><b>{jumlahTerlambat} laporan</b> belum ditangani lebih dari 7 hari.</span>
    </div>
  {/if}

  <div class="stat">
    <div class="kartu">
      <div class="label"><span class="titik menunggu"></span>Menunggu</div>
      <div class="angka">{jumlahMenunggu}</div>
    </div>
    <div class="kartu">
      <div class="label"><span class="titik diproses"></span>Diproses</div>
      <div class="angka">{jumlahDiproses}</div>
    </div>
    <div class="kartu">
      <div class="label"><span class="titik selesai"></span>Selesai</div>
      <div class="angka">{jumlahSelesai}</div>
    </div>
    <div class="kartu">
      <div class="label"><span class="titik kadaluarsa"></span>Kadaluarsa</div>
      <div class="angka">{jumlahKadaluarsa}</div>
    </div>
  </div>

  <h2 class="subjudul">Semua laporan <span class="redup">urut dari yang paling lama</span></h2>

  {#if memuat}
    <p class="redup">Memuat...</p>
  {:else if daftarAktif.length === 0}
    <div class="kartu kosong">
      <b>Tidak ada laporan yang perlu ditangani 🎉</b>
      <p class="redup">Laporan baru dari penghuni akan muncul di sini.</p>
    </div>
  {:else}
    {@render tabel(daftarAktif, true)}
  {/if}
{/if}

<style>
  .galat {
    background: #fde8e8;
    color: #9b1c1c;
    padding: 10px 14px;
    border-radius: 10px;
    font-size: 14px;
    margin-bottom: 16px;
  }
  .reminder {
    display: flex;
    align-items: center;
    gap: 12px;
    background: #fff4d6;
    color: #6b4400;
    padding: 14px 18px;
    border-radius: 14px;
    margin-bottom: 20px;
    font-size: 14px;
  }
  .stat {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 24px;
  }
  .stat .kartu {
    flex: 1;
    min-width: 150px;
    padding: 20px;
  }
  .label {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--teks-redup);
    font-size: 13px;
    font-weight: 600;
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
  .kadaluarsa {
    background: #c0392b;
  }
  .angka {
    font-size: 34px;
    font-weight: 800;
    margin-top: 6px;
  }
  .subjudul {
    font-size: 18px;
    margin-bottom: 12px;
  }
  .subjudul .redup {
    font-size: 14px;
    font-weight: 400;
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
    min-width: 880px;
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
  .sama {
    display: inline-block;
    margin-top: 6px;
    padding: 2px 10px;
    border-radius: 999px;
    background: #e8f1ff;
    color: var(--biru);
    font-size: 12px;
    font-weight: 700;
  }
  .telat {
    color: #9b1c1c;
    font-size: 12px;
    font-weight: 600;
    margin-top: 2px;
  }
  .email {
    word-break: break-all;
    max-width: 220px;
  }
  .mini {
    padding: 6px 12px;
    font-size: 13px;
    border-radius: 8px;
  }
  .mini:hover {
    background: var(--latar);
  }
</style>