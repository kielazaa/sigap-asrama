import { describe, it, expect } from 'vitest'
import { tentukanRole, EMAIL_PETUGAS } from './role.js'

describe('tentukanRole (RBAC dari email)', () => {
  it('email petugas jadi petugas', () => {
    expect(tentukanRole(EMAIL_PETUGAS)).toBe('petugas')
  })

  it('email mahasiswa UNIDA jadi penghuni', () => {
    expect(tentukanRole('budi@student.cs.unida.gontor.ac.id')).toBe('penghuni')
  })

  it('email mahasiswa prodi lain juga penghuni', () => {
    expect(tentukanRole('sari@student.fe.unida.gontor.ac.id')).toBe('penghuni')
  })

  it('huruf besar kecil tidak ngaruh', () => {
    expect(tentukanRole('BUDI@STUDENT.CS.UNIDA.GONTOR.AC.ID')).toBe('penghuni')
  })

  it('email dosen ditolak', () => {
    expect(tentukanRole('dosen@unida.gontor.ac.id')).toBeNull()
  })

  it('email gmail biasa ditolak', () => {
    expect(tentukanRole('seseorang@gmail.com')).toBeNull()
  })

  it('email palsu yang menempel domain UNIDA ditolak', () => {
    expect(tentukanRole('x@student.unida.gontor.ac.id.palsu.com')).toBeNull()
    expect(tentukanRole('x@palsustudent.cs.unida.gontor.ac.id')).toBeNull()
  })

  it('email kosong ditolak', () => {
    expect(tentukanRole('')).toBeNull()
    expect(tentukanRole(undefined)).toBeNull()
  })
})
