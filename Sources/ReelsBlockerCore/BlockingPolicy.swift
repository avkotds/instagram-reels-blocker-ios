import Foundation

public struct BlockingPolicy: Codable, Equatable, Sendable {
    public var schedule: WeeklySchedule
    public var shieldsNativeInstagram: Bool
    public var hidesSafariReelsNavigation: Bool
    public var preservesDirectReelLinks: Bool

    public init(
        schedule: WeeklySchedule,
        shieldsNativeInstagram: Bool = true,
        hidesSafariReelsNavigation: Bool = true,
        preservesDirectReelLinks: Bool = true
    ) {
        self.schedule = schedule
        self.shieldsNativeInstagram = shieldsNativeInstagram
        self.hidesSafariReelsNavigation = hidesSafariReelsNavigation
        self.preservesDirectReelLinks = preservesDirectReelLinks
    }

    public func isActive(at date: Date, calendar: Calendar = .current) -> Bool {
        schedule.contains(date, calendar: calendar)
    }
}
