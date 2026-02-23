import { NextResponse } from "next/server"
import { Resend } from "resend"

let resend: Resend | null = null

function getResendClient(): Resend {
  if (!resend) {
    resend = new Resend(process.env.RESEND_API_KEY)
  }
  return resend
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, phone, subject, message } = body

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: "Kérjük töltse ki az összes kötelező mezőt." },
        { status: 400 },
      )
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: "Érvénytelen email cím." }, { status: 400 })
    }

    const contactEmail = process.env.CONTACT_EMAIL
    if (!contactEmail) {
      console.error("CONTACT_EMAIL environment variable is not set")
      return NextResponse.json(
        { error: "Szerverhiba. Kérjük próbálja újra később." },
        { status: 500 },
      )
    }

    await getResendClient().emails.send({
      from: `Kapcsolat <${process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev"}>`,
      to: contactEmail,
      replyTo: email,
      subject: `[Kapcsolat] ${subject}`,
      html: `
        <h2>Új üzenet a weboldalról</h2>
        <p><strong>Név:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        ${phone ? `<p><strong>Telefon:</strong> ${phone}</p>` : ""}
        <p><strong>Tárgy:</strong> ${subject}</p>
        <hr />
        <p>${message.replace(/\n/g, "<br />")}</p>
      `,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Contact form error:", error)
    return NextResponse.json({ error: "Hiba történt az üzenet küldése közben." }, { status: 500 })
  }
}
