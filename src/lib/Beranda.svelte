<script>
  import { onMount } from 'svelte'
  import { supabase } from './supabase.js'
  import Judul from './Judul.svelte'

  let { nama, email, onLihatSemua } = $props()

  let laporan = $state([])
  let pesan = $state('')

  let jumlahMenunggu = $derived(laporan.filter((l) => l.status === 'Menunggu').length)
  let jumlahDiproses = $derived(laporan.filter((l) => l.status === 'Diproses').length)
  let jumlahSelesai = $derived(laporan.filter((l) => l.status === 'Selesai').length)
  let terbaru = $derived(
    [...laporan].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5)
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
    const { data, error } = await supabase.from('laporan').select('*')

    if (error) {
      pesan = 'Gagal memuat: ' + error.message
    } else {
      laporan = data
      pesan = ''
    }
  }

  onMount(muat)
</script>

<Judul judul={`Halo, ${nama}`} sub="Pantau dan buat laporan fasilitas asramamu." />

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
</div>

<section class="kartu blok">
  <div class="kepala-blok">
    <h2>Laporan terbaru</h2>
    <button class="tautan" onclick={onLihatSemua}>Lihat semua</button>
  </div>

  {#if pesan}<p class="redup">{pesan}</p>{/if}

  {#if terbaru.length === 0}
    <p class="redup">Belum ada laporan.</p>
  {:else}
    {#each terbaru as l (l.id)}
      <div class="baris">
        <div>
          <b>{l.benda}{l.jumlah > 1 ? ` ×${l.jumlah}` : ''}</b>
          <div class="redup kecil">{l.jenis} · {l.rayon}, kamar {l.kamar}</div>
        </div>
        <span class="chip {kelasChip[l.status]}">{l.status}</span>
      </div>
    {/each}
  {/if}
</section>

<style>
  .stat {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 20px;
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
  .angka {
    font-size: 34px;
    font-weight: 800;
    margin-top: 6px;
  }
  .blok {
    margin-bottom: 20px;
  }
  .blok h2 {
    font-size: 18px;
    margin-bottom: 16px;
  }
  .kepala-blok {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }
  .kepala-blok h2 {
    margin: 0;
  }
  .tautan {
    border: 0;
    background: transparent;
    color: var(--biru);
    padding: 0;
  }
  .baris {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding: 14px 0;
    border-top: 1px solid var(--garis);
  }
  .redup {
    color: var(--teks-redup);
  }
  .kecil {
    font-size: 13px;
  }
</style>