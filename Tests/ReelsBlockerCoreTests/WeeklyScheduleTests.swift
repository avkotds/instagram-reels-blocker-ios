import XCTest
@testable import ReelsBlockerCore

final class WeeklyScheduleTests: XCTestCase {
    func testDaytimeWindowContainsOnlyMatchingTimes() throws {
        let schedule = WeeklySchedule(windows: [
            WeeklyWindow(weekday: 2, start: TimeOfDay(hour: 9, minute: 0), end: TimeOfDay(hour: 17, minute: 0))
        ])

        XCTAssertTrue(schedule.contains(try date("2026-07-20T12:00:00Z"), calendar: utcCalendar))
        XCTAssertFalse(schedule.contains(try date("2026-07-20T17:00:00Z"), calendar: utcCalendar))
        XCTAssertFalse(schedule.contains(try date("2026-07-21T12:00:00Z"), calendar: utcCalendar))
    }

    func testOvernightWindowSpansIntoPreviousWeekday() throws {
        let schedule = WeeklySchedule(windows: [
            WeeklyWindow(weekday: 7, start: TimeOfDay(hour: 22, minute: 0), end: TimeOfDay(hour: 2, minute: 0))
        ])

        XCTAssertTrue(schedule.contains(try date("2026-07-25T23:00:00Z"), calendar: utcCalendar))
        XCTAssertTrue(schedule.contains(try date("2026-07-26T01:00:00Z"), calendar: utcCalendar))
        XCTAssertFalse(schedule.contains(try date("2026-07-26T02:00:00Z"), calendar: utcCalendar))
    }

    private var utcCalendar: Calendar {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(secondsFromGMT: 0)!
        return calendar
    }

    private func date(_ value: String) throws -> Date {
        let formatter = ISO8601DateFormatter()
        guard let date = formatter.date(from: value) else {
            throw DateError.invalid
        }
        return date
    }

    private enum DateError: Error {
        case invalid
    }
}
