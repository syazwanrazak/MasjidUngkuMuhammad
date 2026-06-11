import { NextRequest, NextResponse } from 'next/server'
import { getAdminDb } from '@/lib/firebase/admin'
import { Timestamp } from 'firebase-admin/firestore'

// ToyyibPay POSTs form-encoded data to this endpoint after payment
export async function POST(req: NextRequest) {
  try {
    const body = await req.formData()

    // Debug — log every field ToyyibPay sends so we can see the exact field names
    const allFields: Record<string, string> = {}
    body.forEach((value, key) => { allFields[key] = value.toString() })
    console.log('ToyyibPay callback fields:', JSON.stringify(allFields))

    const kariahId      = body.get('order_id')      as string  // billExternalReferenceNo
    const transactionId = body.get('transaction_id') as string
    const billCode      = body.get('billcode')       as string

    // ToyyibPay sometimes uses 'transaction_status', sometimes 'status_id'
    const transactionStatus = (
      body.get('transaction_status') ?? body.get('status_id')
    ) as string | null

    if (!kariahId || !transactionId) {
      console.error('ToyyibPay callback: missing kariahId or transactionId', allFields)
      return NextResponse.json({ error: 'Missing fields.' }, { status: 400 })
    }

    // Only process successful payments (status '1' = success)
    if (transactionStatus !== '1') {
      console.log(`ToyyibPay: non-success status "${transactionStatus}" for ${kariahId}`)
      return NextResponse.json({ ok: true })
    }

    const now     = Timestamp.now()
    const oneYear = new Date(now.toDate())
    oneYear.setFullYear(oneYear.getFullYear() + 1)
    const tarikhTamat = Timestamp.fromDate(oneYear)

    const ref  = getAdminDb().collection('khairat_kematian').doc(kariahId)
    const snap = await ref.get()

    if (snap.exists) {
      // Renewal — extend by 1 year from today
      await ref.update({
        status:     'aktif',
        tarikhMula: now,
        tarikhTamat,
        transactionId,
        billCode,
        renewals:   (snap.data()!.renewals ?? 0) + 1,
        updatedAt:  now,
      })
    } else {
      // First registration
      await ref.set({
        kariahId,
        status:        'aktif',
        tarikhMula:    now,
        tarikhTamat,
        jumlahBayaran: 1, // change back to 30 after testing
        transactionId,
        billCode,
        renewals:      0,
        createdAt:     now,
        updatedAt:     now,
      })
    }

    console.log(`✅ Khairat updated for ${kariahId} — expires ${oneYear.toISOString()}`)
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('ToyyibPay callback error:', err)
    return NextResponse.json({ error: 'Internal error.' }, { status: 500 })
  }
}
