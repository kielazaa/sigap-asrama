<script>
  import { onMount } from 'svelte'
  import { supabase } from './lib/supabase.js'
  import { tentukanRole } from './lib/role.js'
  import Landing from './lib/Landing.svelte'
  import Login from './lib/Login.svelte'
  import Layout from './lib/Layout.svelte'
  import Judul from './lib/Judul.svelte'
  import Beranda from './lib/Beranda.svelte'
  import FormLaporan from './lib/FormLaporan.svelte'
  import LaporanSaya from './lib/LaporanSaya.svelte'
  import DashboardPetugas from './lib/DashboardPetugas.svelte'

  let user = $state(null)
  let role = $state(null)
  let ditolak = $state(false)
  let halaman = $state('landing')
  let halamanApp = $state('beranda')

  const ikon = {
    beranda: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    buat: 'M12 5v14M5 12h14',
    daftar: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
    arsip: 'M21 8v13H3V8M1 3h22v5H1zM10 12h4'
  }

  const menuPenghuni = [
    { id: 'beranda', nama: 'Beranda', ikon: ikon.beranda },
    { id: 'buat', nama: 'Buat laporan', ikon: ikon.buat },
    { id: 'saya', nama: 'Laporan saya', ikon: ikon.daftar }
  ]
    const menuPetugas = [
    { id: 'dashboard', nama: 'Dashboard', ikon: ikon.beranda },
    { id: 'rekap', nama: 'Rekapitulasi', ikon: ikon.arsip }
  ]

  let menu = $derived(role === 'petugas' ? menuPetugas : menuPenghuni)
  let halamanAktif = $derived(
    role === 'petugas' ? (halamanApp === 'rekap' ? 'rekap' : 'dashboard') : halamanApp
  )
  let namaTampil = $derived(
    user?.user_metadata?.full_name ?? (role === 'petugas' ? 'Petugas' : 'Penghuni')
  )
  let namaDepan = $derived(namaTampil.split(' ')[0])

  async function cekUser(session) {
    user = session?.user ?? null
    role = user ? tentukanRole(user.email) : null

    if (user && !role) {
      ditolak = true
      halaman = 'login'
      await supabase.auth.signOut()
      user = null
    }
  }

  onMount(async () => {
    const { data } = await supabase.auth.getSession()
    await cekUser(data.session)

    supabase.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => cekUser(session), 0)
    })
  })

  async function masuk() {
    ditolak = false
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
                redirectTo: window.location.origin + import.meta.env.BASE_URL,
        queryParams: { prompt: 'select_account' }
      }
    })
  }

  async function keluar() {
    await supabase.auth.signOut()
    halaman = 'landing'
    halamanApp = 'beranda'
  }
</script>

{#if user}
  <Layout
    {menu}
    aktif={halamanAktif}
    onPilih={(id) => (halamanApp = id)}
    email={user.email}
    nama={namaTampil}
    onKeluar={keluar}
  >
    {#if role === 'petugas'}
      <DashboardPetugas halaman={halamanAktif} />
    {:else if halamanApp === 'buat'}
      <Judul judul="Buat laporan" sub="Isi form di bawah untuk melaporkan kerusakan atau kehilangan." />
      <section class="kartu">
        <FormLaporan email={user.email} />
      </section>
    {:else if halamanApp === 'saya'}
      <Judul judul="Laporan saya" sub="Semua laporan yang pernah kamu buat." />
      <LaporanSaya />
    {:else}
      <Beranda nama={namaDepan} email={user.email} onLihatSemua={() => (halamanApp = 'saya')} />
    {/if}
  </Layout>
{:else if halaman === 'login'}
  <Login onMasukGoogle={masuk} onKembali={() => (halaman = 'landing')} {ditolak} />
{:else}
  <Landing onLogin={() => (halaman = 'login')} onMasukGoogle={masuk} />
{/if}