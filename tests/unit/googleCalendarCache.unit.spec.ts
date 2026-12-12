// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const list = vi.fn()

vi.mock("googleapis", () => ({
  google: {
    auth: { JWT: vi.fn() },
    calendar: () => ({ events: { list } }),
  },
}))

const event = (summary: string) => ({
  data: { items: [{ id: summary, summary, start: { date: "2026-12-14" }, end: {} }] },
})

describe("getCalendarEventsForWeek cache", () => {
  beforeEach(() => {
    vi.resetModules()
    vi.useFakeTimers()
    list.mockReset()
    process.env.GOOGLE_SERVICE_ACCOUNT = Buffer.from(
      JSON.stringify({ client_email: "x@y.z", private_key: "k" }),
    ).toString("base64")
    process.env.GOOGLE_CALENDAR_ID = "cal"
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("shares one Google request between concurrent callers", async () => {
    list.mockResolvedValue(event("A 8-12"))
    const { getCalendarEventsForWeek } = await import("@/lib/googleCalendar")

    const [a, b] = await Promise.all([getCalendarEventsForWeek(0), getCalendarEventsForWeek(0)])

    expect(list).toHaveBeenCalledTimes(1)
    expect(a).toEqual(b)
  })

  it("serves cached data while fresh, then stale data while refreshing in the background", async () => {
    list.mockResolvedValueOnce(event("old 8-12")).mockResolvedValueOnce(event("new 8-12"))
    const { getCalendarEventsForWeek } = await import("@/lib/googleCalendar")

    expect((await getCalendarEventsForWeek(0))[0].summary).toBe("old 8-12")

    vi.advanceTimersByTime(60_000) // still fresh
    expect((await getCalendarEventsForWeek(0))[0].summary).toBe("old 8-12")
    expect(list).toHaveBeenCalledTimes(1)

    vi.advanceTimersByTime(10 * 60_000) // stale: answered from cache, refresh starts
    expect((await getCalendarEventsForWeek(0))[0].summary).toBe("old 8-12")
    expect(list).toHaveBeenCalledTimes(2)

    await vi.runAllTimersAsync()
    expect((await getCalendarEventsForWeek(0))[0].summary).toBe("new 8-12")
  })

  it("keeps serving the stale schedule if the background refresh fails", async () => {
    list.mockResolvedValueOnce(event("old 8-12")).mockRejectedValue(new Error("Google down"))
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {})
    const { getCalendarEventsForWeek } = await import("@/lib/googleCalendar")

    await getCalendarEventsForWeek(0)
    vi.advanceTimersByTime(10 * 60_000)

    expect((await getCalendarEventsForWeek(0))[0].summary).toBe("old 8-12")
    await vi.runAllTimersAsync()
    expect((await getCalendarEventsForWeek(0))[0].summary).toBe("old 8-12")
    errorSpy.mockRestore()
  })

  it("waits for Google when the cached entry is too old", async () => {
    list.mockResolvedValueOnce(event("old 8-12")).mockResolvedValueOnce(event("new 8-12"))
    const { getCalendarEventsForWeek } = await import("@/lib/googleCalendar")

    await getCalendarEventsForWeek(0)
    vi.advanceTimersByTime(7 * 60 * 60_000)

    expect((await getCalendarEventsForWeek(0))[0].summary).toBe("new 8-12")
  })
})
