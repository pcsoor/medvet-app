import { DoctorScheduleEntry } from "@/types/calendar"

export const DoctorRow = ({ entry }: { entry: DoctorScheduleEntry }) => {
  const { fullProfile } = entry

  return (
    <div>
      <p>{fullProfile?.fullName}</p>
      <p>
        {entry.startHour} - {entry.endHour}
      </p>
    </div>
  )
}
