import { NextRequest, NextResponse } from 'next/server'

const TOYYIBPAY_BASE = process.env.NEXT_PUBLIC_TOYYIBPAY_SANDBOX === 'true'
  ? 'https://dev.toyyibpay.com'
  : 'https://toyyibpay.com'

const FEE_CENTS = 3000 // RM30.00

export async function POST(req: NextRequest) {
  try {
    const { kariahId, nama, email, telefon, isRenewal } = await req.json()

    if (!kariahId || !nama || !email) {
      return NextResponse.json({ error: 'Maklumat tidak lengkap.' }, { status: 400 })
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL!
    const params = new URLSearchParams({
      userSecretKey:           process.env.TOYYIBPAY_USER_SECRET_KEY!,
      categoryCode:            process.env.TOYYIBPAY_CATEGORY_CODE!,
      billName:                'Khairat Kematian Al-Itisam',
      billDescription:         isRenewal ? 'Penjanaan Semula Tahunan Khairat Kematian' : 'Pendaftaran Khairat Kematian',
      billPriceSetting:        '1',
      billPayorInfo:           '1',
      billAmount:              String(FEE_CENTS),
      billReturnUrl:           `${appUrl}/kariah/bayaran/berjaya`,
      billCallbackUrl:         `${appUrl}/api/toyyibpay/callback`,
      billExternalReferenceNo: kariahId,
      billTo:                  nama,
      billEmail:               email,
      billPhone:                telefon || '',
      billSplitPayment:        '0',
      billSplitPaymentArgs:    '',
      billPaymentChannel:      '0',
      billContentEmail:        'Terima kasih kerana membayar yuran Khairat Kematian Masjid Al-Itisam.',
      billChargeToCustomer:    '1',
    })

    const tpRes = await fetch(`${TOYYIBPAY_BASE}/index.php/api/createBill`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body:    params.toString(),
    })

    const tpData = await tpRes.json()

    if (!Array.isArray(tpData) || !tpData[0]?.BillCode) {
      console.error('ToyyibPay error:', tpData)
      return NextResponse.json({ error: 'Gagal mencipta bil ToyyibPay.' }, { status: 502 })
    }

    const billCode = tpData[0].BillCode
    return NextResponse.json({ billCode })
  } catch (err) {
    console.error('create-bill error:', err)
    return NextResponse.json({ error: 'Ralat pelayan.' }, { status: 500 })
  }
}
