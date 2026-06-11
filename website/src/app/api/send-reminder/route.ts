import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'

interface ReminderPayload {
  recipients: { name: string; email: string; tarikhTamat: string; daysLeft: number }[]
}

export async function POST(req: NextRequest) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  const FROM   = process.env.RESEND_FROM_EMAIL ?? 'khairat@alitisam.my'

  try {
    const { recipients } = await req.json() as ReminderPayload

    if (!recipients?.length) {
      return NextResponse.json({ error: 'No recipients.' }, { status: 400 })
    }

    const results = await Promise.allSettled(
      recipients.map(r =>
        resend.emails.send({
          from:    `Masjid Al-Itisam <${FROM}>`,
          to:      r.email,
          subject: `⚠️ Peringatan: Khairat Kematian anda tamat dalam ${r.daysLeft} hari`,
          html: `
<div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; color: #111827;">
  <div style="background: #1F3A3D; padding: 28px 32px; text-align: center;">
    <img src="https://alitisam.my/logo.png" alt="Masjid Al-Itisam" style="height: 70px;" />
  </div>

  <div style="padding: 36px 32px; background: #fff; border: 1px solid #e5e7eb; border-top: none;">
    <p style="font-size: 15px; color: #374151;">As-Salam, <strong>${r.name}</strong>,</p>

    <p style="font-size: 14px; color: #6b7280; line-height: 1.7;">
      Ini adalah peringatan bahawa keahlian <strong>Skim Khairat Kematian</strong> anda di Masjid Al-Itisam
      akan <strong style="color: #b91c1c;">tamat dalam ${r.daysLeft} hari</strong> pada
      <strong>${r.tarikhTamat}</strong>.
    </p>

    <div style="background: #fef9c3; border: 1px solid #fde047; border-radius: 6px; padding: 16px 20px; margin: 24px 0;">
      <strong style="color: #854d0e;">Tarikh Tamat:</strong>
      <span style="color: #92400e; margin-left: 8px;">${r.tarikhTamat}</span>
    </div>

    <p style="font-size: 14px; color: #6b7280; line-height: 1.7;">
      Sila log masuk ke Portal Kariah dan lakukan penjanaan semula sebelum tarikh tamat untuk memastikan
      anda dan keluarga terus dilindungi.
    </p>

    <div style="text-align: center; margin: 32px 0;">
      <a href="https://alitisam.my/kariah/khairat"
         style="background: #1F3A3D; color: #fff; padding: 14px 32px; text-decoration: none; border-radius: 2px; font-weight: 600; font-size: 14px;">
        Renew Sekarang
      </a>
    </div>

    <p style="font-size: 12px; color: #9ca3af; text-align: center; margin-top: 32px;">
      Masjid Al-Itisam · Jalan Sastera U2/1, Taman TTDI Jaya, 40150 Shah Alam<br/>
      E-mel ini dihantar secara automatik. Sila jangan balas.
    </p>
  </div>
</div>`,
        }),
      ),
    )

    const sent   = results.filter(r => r.status === 'fulfilled').length
    const failed = results.filter(r => r.status === 'rejected').length

    return NextResponse.json({ sent, failed })
  } catch (err) {
    console.error('send-reminder error:', err)
    return NextResponse.json({ error: 'Ralat pelayan.' }, { status: 500 })
  }
}
