import { DoctorScheduleEntry } from "@/types/calendar"

export const DoctorRow = ({ entry }: { entry: DoctorScheduleEntry }) => {
  const { fullProfile, isMorning, isAfternoon, isCurrentlyIn, displayTime } = entry

  return (
    <div>
      <p>{fullProfile?.fullName}</p>
      <p>
        {entry.startHour} - {entry.endHour}
      </p>
    </div>
  )
}
