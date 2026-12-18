// Email yang jadi Petugas (cuma 1)
export const EMAIL_PETUGAS = 'zeedakielahmad@gmail.com'

// Email gmail biasa buat ngetes (nanti dihapus kalau udah dipakai beneran)
const EMAIL_UJI_PENGHUNI = []

export function tentukanRole(email) {
  const e = (email ?? '').toLowerCase()

  if (e === EMAIL_PETUGAS.toLowerCase()) return 'petugas'

  const emailMahasiswa = /^[^@]+@student\.([a-z0-9-]+\.)*unida\.gontor\.ac\.id$/.test(e)
  const emailUji = EMAIL_UJI_PENGHUNI.map((x) => x.toLowerCase()).includes(e)

  if (emailMahasiswa || emailUji) return 'penghuni'

  return null // ditolak
}