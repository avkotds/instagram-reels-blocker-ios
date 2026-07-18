import Foundation

public struct WeeklySchedule: Codable, Equatable, Sendable {
    public var windows: [WeeklyWindow]

    public init(windows: [WeeklyWindow]) {
        self.windows = windows
    }

    public func contains(_ date: Date, calendar: Calendar = .current) -> Bool {
        windows.contains { $0.contains(date, calendar: calendar) }
    }
}

public struct WeeklyWindow: Codable, Equatable, Sendable {
    public var weekday: Int
    public var start: TimeOfDay
    public var end: TimeOfDay

    public init(weekday: Int, start: TimeOfDay, end: TimeOfDay) {
        precondition((1...7).contains(weekday), "weekday must use Calendar weekday values 1...7")
        self.weekday = weekday
        self.start = start
        self.end = end
    }

    public func contains(_ date: Date, calendar: Calendar = .current) -> Bool {
        let components = calendar.dateComponents([.weekday, .hour, .minute], from: date)
        guard let dateWeekday = components.weekday,
              let hour = components.hour,
              let minute = components.minute else {
            return false
        }

        let current = TimeOfDay(hour: hour, minute: minute)
        if start <= end {
            return dateWeekday == weekday && current >= start && current < end
        }

        let nextWeekday = weekday == 7 ? 1 : weekday + 1
        return (dateWeekday == weekday && current >= start) ||
            (dateWeekday == nextWeekday && current < end)
    }
}

public struct TimeOfDay: Codable, Comparable, Equatable, Sendable {
    public var hour: Int
    public var minute: Int

    public init(hour: Int, minute: Int) {
        precondition((0...23).contains(hour), "hour must be 0...23")
        precondition((0...59).contains(minute), "minute must be 0...59")
        self.hour = hour
        self.minute = minute
    }

    public static func < (lhs: TimeOfDay, rhs: TimeOfDay) -> Bool {
        (lhs.hour, lhs.minute) < (rhs.hour, rhs.minute)
    }
}
