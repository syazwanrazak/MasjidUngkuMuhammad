export type ZakatJenis = 'pendapatan' | 'simpanan' | 'emas' | 'perak' | 'kwsp' | 'perniagaan'

export const KADAR_ZAKAT = 0.025
export const NISAB_EMAS_GRAM = 85
export const NISAB_PERAK_GRAM = 595
export const DEFAULT_HARGA_EMAS = 400   // RM/g — approx 2025 market rate
export const DEFAULT_HARGA_PERAK = 4.5  // RM/g — approx 2025 market rate

export interface HasilZakat {
  wajib: boolean
  zakatSebulan: number
  zakatSetahun: number
  nisab: number
  nota: string
}

function nisab(hargaEmas: number): number {
  return NISAB_EMAS_GRAM * hargaEmas
}

export function hitungZakatPendapatan(pendapatanBulanan: number, hargaEmas: number): HasilZakat {
  const had = nisab(hargaEmas)
  const tahunan = pendapatanBulanan * 12
  const wajib = tahunan >= had
  const sebulan = wajib ? pendapatanBulanan * KADAR_ZAKAT : 0
  return {
    wajib, zakatSebulan: sebulan, zakatSetahun: sebulan * 12, nisab: had,
    nota: 'Kadar 2.5% daripada pendapatan kasar bulanan. Nisab = 85g emas (semak kadar semasa dengan LZMS/MAIS negeri anda).',
  }
}

export function hitungZakatSimpanan(jumlah: number, hargaEmas: number): HasilZakat {
  const had = nisab(hargaEmas)
  const wajib = jumlah >= had
  return {
    wajib, zakatSebulan: 0, zakatSetahun: wajib ? jumlah * KADAR_ZAKAT : 0, nisab: had,
    nota: 'Kadar 2.5% daripada jumlah simpanan yang telah mencapai haul (1 tahun Hijri).',
  }
}

export function hitungZakatEmas(beratGram: number, hargaPerGram: number): HasilZakat {
  const nilai = beratGram * hargaPerGram
  const had = NISAB_EMAS_GRAM * hargaPerGram
  const wajib = beratGram >= NISAB_EMAS_GRAM
  return {
    wajib, zakatSebulan: 0, zakatSetahun: wajib ? nilai * KADAR_ZAKAT : 0, nisab: had,
    nota: `Nisab emas = 85g. Anda mempunyai ${beratGram}g emas (RM ${nilai.toLocaleString('ms-MY', { minimumFractionDigits: 2 })}).`,
  }
}

export function hitungZakatPerak(beratGram: number, hargaPerGram: number): HasilZakat {
  const nilai = beratGram * hargaPerGram
  const had = NISAB_PERAK_GRAM * hargaPerGram
  const wajib = beratGram >= NISAB_PERAK_GRAM
  return {
    wajib, zakatSebulan: 0, zakatSetahun: wajib ? nilai * KADAR_ZAKAT : 0, nisab: had,
    nota: `Nisab perak = 595g. Anda mempunyai ${beratGram}g perak (RM ${nilai.toLocaleString('ms-MY', { minimumFractionDigits: 2 })}).`,
  }
}

export function hitungZakatKWSP(jumlah: number, hargaEmas: number): HasilZakat {
  const had = nisab(hargaEmas)
  const wajib = jumlah >= had
  return {
    wajib, zakatSebulan: 0, zakatSetahun: wajib ? jumlah * KADAR_ZAKAT : 0, nisab: had,
    nota: 'Kadar 2.5% daripada jumlah pengeluaran KWSP (bahagian caruman pekerja sahaja).',
  }
}

export function hitungZakatPerniagaan(aset: number, liabiliti: number, hargaEmas: number): HasilZakat {
  const modal = Math.max(0, aset - liabiliti)
  const had = nisab(hargaEmas)
  const wajib = modal >= had
  return {
    wajib, zakatSebulan: 0, zakatSetahun: wajib ? modal * KADAR_ZAKAT : 0, nisab: had,
    nota: 'Formula: (Aset semasa − Liabiliti semasa) × 2.5%. Haul = 1 tahun Hijri.',
  }
}
