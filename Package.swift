// swift-tools-version: 5.9

import PackageDescription

let package = Package(
    name: "InstagramReelsBlocker",
    platforms: [
        .iOS(.v16),
        .macOS(.v13)
    ],
    products: [
        .library(
            name: "ReelsBlockerCore",
            targets: ["ReelsBlockerCore"]
        )
    ],
    targets: [
        .target(
            name: "ReelsBlockerCore"
        ),
        .testTarget(
            name: "ReelsBlockerCoreTests",
            dependencies: ["ReelsBlockerCore"]
        )
    ]
)
