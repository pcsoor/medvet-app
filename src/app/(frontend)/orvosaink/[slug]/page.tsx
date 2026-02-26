import { Clock } from "lucide-react"
import { notFound } from "next/navigation"
import { getPayload } from "payload"

import { BusinessHoursCard } from "@/components/blocks/BusinessHoursCard"
import { ImageMedia } from "@/components/Media/ImageMedia"
import {
  formatLocalDate,
  getCalendarEventsForWeek,
  getWeekRange,
  parseClinicShift,
} from "@/lib/googleCalendar"
import configPromise from "@payload-config"

const DAY_NAMES = ["Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek", "Szombat", "Vasárnap"]

type DoctorAvailability = {
  dayName: string
  dateString: string
  date: Date
  isToday: boolean
  shifts: string[]
}

async function getDoctorWeeklyAvailability(shortName: string): Promise<DoctorAvailability[]> {
  let events: Awaited<ReturnType<typeof getCalendarEventsForWeek>> = []
  try {
    events = await getCalendarEventsForWeek(0)
  } catch {
    return []
  }

  const { start: weekStart } = getWeekRange(0)
  const today = formatLocalDate(new Date())

  return DAY_NAMES.map((dayName, index) => {
    const date = new Date(weekStart)
    date.setDate(weekStart.getDate() + index)
    const dateString = formatLocalDate(date)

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
  params: Promise<{ slug: string }>
}

export default async function DoctorPage({ params }: DoctorsPageProps) {
  const { slug } = await params
  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: "doctors",
    depth: 2,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  const doctor = result.docs[0]

  if (!doctor) return notFound()

  const availability = doctor.shortName
    ? await getDoctorWeeklyAvailability(doctor.shortName)
    : []

  return (
    <>
      {/* Hero / Header section */}
      <div className="doctor-profile">
        <div className="doctor-profile__container">
          {/* Top: Photo + Name + Weekly availability */}
          <div className="doctor-profile__header">
            <div className="doctor-profile__image">
              <ImageMedia resource={doctor.photo} alt={doctor.fullName} fill />
            </div>
            <div className="doctor-profile__header-content">
              <h1 className="doctor-profile__name">{doctor.fullName}</h1>
              <p className="doctor-profile__position">{doctor.position}</p>

              {availability.length > 0 && (
                <div className="doctor-profile__availability">
                  <div className="doctor-profile__availability-label">
                    <Clock size={14} />
                    <span>Heti időpontok</span>
                  </div>
                  <div className="doctor-profile__availability-grid">
                    {availability.map((day) => (
                      <div
                        key={day.dateString}
                        className={`doctor-profile__availability-day${day.isToday ? " is-today" : ""}`}
                      >
                        <span className="doctor-profile__availability-day-name">
                          {day.dayName}
                        </span>
                        {day.shifts.length > 0 ? (
                          <div className="doctor-profile__availability-times">
                            {day.shifts.map((shift) => (
                              <span key={shift}>{shift}</span>
                            ))}
                          </div>
                        ) : (
                          <span className="doctor-profile__availability-closed">nem rendel</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Content area: two columns */}
        </div>
      </div>
      <div className="doctor-profile__content-wrapper">
        <div className="doctor-profile__container">
          <div className="doctor-profile__content">
            {/* Left column: introduction, qualifications */}
            <div className="doctor-profile__main">
              {doctor.introductionSection?.introductionText && (
                <div className="doctor-profile__section">
                  <h3 className="doctor-profile__heading">
                    {doctor.introductionSection.sectionLabel}
                  </h3>
                  <div className="section-card">
                    <p className="doctor-profile__text">
                      {doctor.introductionSection.introductionText}
                    </p>
                  </div>
                </div>
              )}

              {doctor.qualificationsSection?.qualifications &&
                doctor.qualificationsSection.qualifications.length > 0 && (
                  <div className="doctor-profile__section">
                    <h3 className="doctor-profile__heading">
                      {doctor.qualificationsSection.sectionLabel}
                    </h3>
                    <div className="section-card">
                      <div className="doctor-profile__qualifications">
                        {doctor.qualificationsSection.qualifications.map((q) => (
                          <div key={q.id} className="doctor-profile__qualification">
                            <span className="doctor-profile__qualification-dot" />
                            <span>{q.qualification}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
            </div>

            {/* Right column: info block */}
            <div className="doctor-profile__sidebar">
              <BusinessHoursCard title="Elérhetőség" showPhone />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
