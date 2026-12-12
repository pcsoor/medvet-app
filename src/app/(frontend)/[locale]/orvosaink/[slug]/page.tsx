import configPromise from "@payload-config"
import { RichText } from "@payloadcms/richtext-lexical/react"
import { addDays, format } from "date-fns"
import { Clock } from "lucide-react"
import { Metadata } from "next"
import { notFound } from "next/navigation"
import { getPayload, TypedLocale } from "payload"

import type { SiteLabel } from "@/payload-types"

import { BusinessHoursCard } from "@/components/features/business-hours/BusinessHoursCard"
import { AvailabilityGrid } from "@/components/features/doctors/AvailabilityGrid"
import { ImageMedia } from "@/components/media/ImageMedia"
import { JsonLd } from "@/components/seo/JsonLd"
import { SetAlternateLocales } from "@/contexts/AlternateLocales"
import { assertLocale } from "@/i18n/assertLocale"
import localization from "@/i18n/localization"
import { getLocalizedDayNames } from "@/lib/dayNames"
import { getCachedGlobal } from "@/lib/getCachedGlobal"
import { getDocAlternates } from "@/lib/getDocAlternates"
import {
  getCalendarEventsForWeek,
  getClinicToday,
  getWeekRange,
  parseClinicShift,
} from "@/lib/googleCalendar"
import { generateMeta } from "@/utilities/generateMeta"
import { getServerSideURL } from "@/utilities/getURL"
import { richTextConverters } from "@/utilities/richTextConverters"
import { buildPhysicianLd } from "@/utilities/structuredData"

type DoctorAvailability = {
  dayName: string
  dateString: string
  date: Date
  isToday: boolean
  shifts: string[]
}

async function getDoctorWeeklyAvailability(
  shortName: string,
  dayNames: string[],
): Promise<DoctorAvailability[]> {
  let events: Awaited<ReturnType<typeof getCalendarEventsForWeek>> = []
  try {
    events = await getCalendarEventsForWeek(0)
  } catch {
    return []
  }

  const { start: weekStart } = getWeekRange(0)
  const today = getClinicToday()

  return dayNames.map((dayName, index) => {
    const date = addDays(weekStart, index)
    const dateString = format(date, "yyyy-MM-dd")

    const dayEvents = events.filter((e) => e.date === dateString)
    const shifts: string[] = []

    for (const event of dayEvents) {
      const parsed = parseClinicShift(event.summary)
      if (!parsed) continue

      if (parsed.name.toLowerCase() === shortName.toLowerCase()) {
        for (const range of parsed.timeRanges) {
          const display = `${String(range.startHour).padStart(2, "0")}:00 - ${String(range.endHour).padStart(2, "0")}:00`
          if (!shifts.includes(display)) {
            shifts.push(display)
          }
        }
      }
    }

    return {
      dayName,
      dateString,
      date,
      isToday: dateString === today,
      shifts,
    }
  })
}

type DoctorsPageProps = {
  params: Promise<{ slug: string; locale: TypedLocale }>
}

export default async function DoctorPage({ params }: DoctorsPageProps) {
  const { slug, locale } = await params
  assertLocale(locale)

  const [doctor, siteLabels, contact] = await Promise.all([
    queryDoctorBySlug({ slug, locale }),
    getCachedGlobal({ slug: "site-labels", locale }) as Promise<SiteLabel>,
    getCachedGlobal({ slug: "contact", locale }),
  ])

  if (!doctor) return notFound()

  const physicianLd = buildPhysicianLd({
    doctor,
    locale: locale as "hu" | "en",
    defaultLocale: localization.defaultLocale as "hu" | "en",
    siteUrl: getServerSideURL(),
    orgName: contact.companyName,
  })

  const dayNames = getLocalizedDayNames(locale)
  const weeklyScheduleLabel = siteLabels.doctorWeeklySchedule ?? "E heti időpontok"
  const notAvailableLabel = siteLabels.doctorNotAvailable ?? "nem rendel"

  const availability = doctor.shortName
    ? await getDoctorWeeklyAvailability(doctor.shortName, dayNames)
    : []

  const alternates = await getDocAlternates({
    collection: "doctors",
    id: doctor.id,
    currentLocale: locale,
    pathname: "/orvosaink/[slug]",
  })

  return (
    <>
      <JsonLd id="ld-physician" data={physicianLd} />
      <SetAlternateLocales alternates={alternates} />
      <div className="doctor-profile">
        <header className="doctor-profile__hero">
          <div className="doctor-profile__container">
            <div className="doctor-profile__hero-layout">
              <div className="doctor-profile__image">
                <ImageMedia resource={doctor.photo} alt={doctor.fullName} fill />
              </div>

              <div className="doctor-profile__header-content">
                <div className="flex flex-col gap-0">
                  <h1 className="doctor-profile__name">{doctor.fullName}</h1>
                  <p className="doctor-profile__position">{doctor.position}</p>
                </div>

                {doctor.qualificationsSection?.qualifications &&
                  doctor.qualificationsSection.qualifications.length > 0 && (
                    <div className="doctor-profile__qualifications">
                      {doctor.qualificationsSection.qualifications.map((q) => (
                        <div key={q.id} className="doctor-profile__qualification">
                          <span>{q.qualification}</span>
                        </div>
                      ))}
                    </div>
                  )}
              </div>

              {availability.length > 0 && (
                <div className="doctor-profile__availability">
                  <div className="doctor-profile__availability-label">
                    <Clock size={14} />
                    <span>{weeklyScheduleLabel}</span>
                  </div>
                  <AvailabilityGrid>
                    {availability.map((day) => (
                      <div
                        key={day.dateString}
                        className={`doctor-profile__availability-day${day.isToday ? " is-today" : ""}${day.shifts.length === 0 ? " is-closed" : ""}`}
                      >
                        <span className="doctor-profile__availability-day-info">
                          <span className="doctor-profile__availability-day-name">
                            <span className="doctor-profile__day-full">{day.dayName}</span>
                            <span className="doctor-profile__day-short">
                              {day.dayName.slice(0, 3)}
                            </span>
                          </span>
                          <span className="doctor-profile__availability-date">
                            {day.date.getDate()}
                          </span>
                        </span>
                        {day.shifts.length > 0 ? (
                          <div className="doctor-profile__availability-times">
                            {day.shifts.map((shift) => (
                              <span key={shift}>{shift}</span>
                            ))}
                          </div>
                        ) : (
                          <span className="doctor-profile__availability-closed">
                            {notAvailableLabel}
                          </span>
                        )}
                      </div>
                    ))}
                  </AvailabilityGrid>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="doctor-profile__content-wrapper">
          <div className="doctor-profile__container">
            <div className="doctor-profile__content">
              <div className="doctor-profile__main">
                {doctor.introductionSection?.introductionText?.root && (
                  <div className="doctor-profile__section">
                    <h3 className="doctor-profile__heading">
                      {doctor.introductionSection.sectionLabel}
                    </h3>
                    <div className="section-card rich-text">
                      <RichText
                        data={doctor.introductionSection.introductionText}
                        converters={richTextConverters}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="doctor-profile__sidebar">
                <BusinessHoursCard />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export async function generateMetadata({ params }: DoctorsPageProps): Promise<Metadata> {
  const { slug, locale } = await params
  assertLocale(locale)
  const service = await queryDoctorBySlug({ slug, locale })

  return generateMeta({ doc: service, locale })
}

export async function queryDoctorBySlug({ slug, locale }: { slug: string; locale: string }) {
  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: "doctors",
    depth: 2,
    locale: locale as TypedLocale,
    where: { slug: { equals: slug } },
  })

  return result.docs[0] || null
}
