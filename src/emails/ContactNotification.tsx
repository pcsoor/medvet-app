import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Tailwind,
  Text,
} from "@react-email/components"

interface ContactNotificationProps {
  name: string
  email: string
  phone?: string
  subject: string
  message: string
}

export default function ContactNotification({
  name = "Kovács Anna",
  email = "anna@example.com",
  phone = "+36 20 123 4567",
  subject = "Időpont egyeztetés",
  message = "Szeretnék időpontot foglalni a kutyám oltására jövő héten.\n\nKöszönöm szépen!",
}: ContactNotificationProps) {
  return (
    <Html lang="hu">
      <Head />
      <Preview>{`Új üzenet ${name}-tól: ${subject}`}</Preview>
      <Tailwind
        config={{
          theme: {
            extend: {
              colors: {
                "primary-blue": "#19364d",
                "primary-gold": "#bfbb9b",
              },
            },
          },
        }}
      >
        <Body className="bg-slate-100 font-sans py-10">
          <Container className="bg-white rounded-xl max-w-[560px] mx-auto overflow-hidden shadow-sm">
            {/* Header bar */}
            <Section className="bg-primary-blue px-8 py-6">
              <Text className="text-slate-400 text-xs uppercase tracking-widest m-0 mb-1">
                Med.Vet. | Kapcsolatfelvétel
              </Text>
              <Heading as="h1" className="text-white text-xl font-semibold m-0">
                Új üzenet érkezett
              </Heading>
            </Section>

            {/* Sender card */}
            <Section className="px-8 pt-7 pb-2">
              <Text className="text-slate-500 text-xs uppercase tracking-wider m-0 mb-3">
                Feladó
              </Text>
              <Text className="text-slate-900 text-base font-semibold m-0">{name}</Text>
              <Text className="m-0 mt-1">
                <Link href={`mailto:${email}`} className="text-blue-700 text-sm no-underline">
                  {email}
                </Link>
              </Text>
              {phone && (
                <Text className="m-0 mt-1">
                  <Link
                    href={`tel:${phone.replace(/\s/g, "")}`}
                    className="text-slate-600 text-sm no-underline"
                  >
                    {phone}
                  </Link>
                </Text>
              )}
            </Section>

            <Hr className="border-slate-200 mx-8 my-5" />

            {/* Subject */}
            <Section className="px-8 pb-2">
              <Text className="text-slate-500 text-xs uppercase tracking-wider m-0 mb-2">
                Tárgy
              </Text>
              <Text className="text-slate-900 text-base font-medium m-0">{subject}</Text>
            </Section>

            <Hr className="border-slate-200 mx-8 my-5" />

            {/* Message */}
            <Section className="px-8 pb-8">
              <Text className="text-slate-500 text-xs uppercase tracking-wider m-0 mb-3">
                Üzenet
              </Text>
              <Section className="bg-slate-50 border border-slate-200 rounded-lg px-5 py-4">
                <Text className="text-slate-800 text-sm leading-6 m-0 whitespace-pre-wrap">
                  {message}
                </Text>
              </Section>
            </Section>

            {/* Footer action hint */}
            <Section className="bg-slate-50 border-t border-slate-200 px-8 py-5">
              <Text className="text-slate-500 text-xs leading-5 m-0">
                Válaszoláshoz egyszerűen használja a <strong>Válasz</strong> gombot — az üzenet
                közvetlenül {name} címére megy.
              </Text>
            </Section>
          </Container>

          <Text className="text-center text-slate-400 text-xs mt-6 mb-0">
            Med.Vet. Állatorvosi Rendelő
          </Text>
        </Body>
      </Tailwind>
    </Html>
  )
}
