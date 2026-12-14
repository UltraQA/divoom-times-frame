import AppKit
import Foundation
import CoreText

struct Quote: Decodable {
    let value: Double?
    let source: String?
    let symbol: String
    let name: String?
    let changePercent: Double?
}

struct WeatherDay: Decodable {
    let date: String
    let highC: Double?
    let lowC: Double?
    let weatherCode: Int?
    let condition: String?
}

struct WeatherSnapshot: Decodable {
    let location: String?
    let temperatureC: Double?
    let feelsLikeC: Double?
    let highC: Double?
    let lowC: Double?
    let condition: String?
    let humidity: Double?
    let windSpeedKmh: Double?
    let forecast: [WeatherDay]?
}

struct Snapshot: Decodable {
    let generatedAt: String?
    let weather: WeatherSnapshot?
    let stocks: [Quote]
    let fxCrypto: [Quote]
    let marketSummary: [Quote]
}

let args = CommandLine.arguments
let backgroundPath = args.count > 1 ? args[1] : "themes/pixel-stockholm/assets/pixel-stockholm-widget-bg.jpg"
let outputPath = args.count > 2 ? args[2] : "themes/pixel-stockholm/assets/pixel-stockholm-data-v1.jpg"
let snapshotPath = args.count > 3 ? args[3] : ""
let includesStaticClock = args.count <= 4 || args[4] != "no-clock"
let modulesPath = args.count > 5 ? args[5] : ""

struct ImageModule: Decodable {
    let type: String
    let variant: String?
    let weatherStyle: String?
    let asset: String?
    let fontId: Int?
    let fontSize: Double?
    let calendarLayout: CalendarLayout?
    let imageFit: String?
    let x: Double
    let y: Double
    let w: Double
    let h: Double
}

struct CalendarLayout: Decodable {
    let columns: Int?
    let rows: Int?
    let alignment: String?
    let weekdayAlignment: String?
    let dateAlignment: String?
}

struct ModulePlan: Decodable {
    let modules: [ImageModule]
    let visibleSlots: [String]?
}

var plannedVisibleSlots: Set<String> = []
var hasVisibilityPlan = false

func loadModules() -> [ImageModule] {
    guard !modulesPath.isEmpty,
          let data = FileManager.default.contents(atPath: modulesPath),
          let plan = try? JSONDecoder().decode(ModulePlan.self, from: data) else { return [] }
    if let visibleSlots = plan.visibleSlots {
        plannedVisibleSlots = Set(visibleSlots)
        hasVisibilityPlan = true
    }
    return plan.modules
}

func slotIsVisible(_ id: String) -> Bool {
    !hasVisibilityPlan || plannedVisibleSlots.contains(id)
}

func loadSnapshot() -> Snapshot {
    if !snapshotPath.isEmpty, let data = FileManager.default.contents(atPath: snapshotPath), !data.isEmpty {
        return (try? JSONDecoder().decode(Snapshot.self, from: data)) ?? Snapshot(generatedAt: nil, weather: nil, stocks: [], fxCrypto: [], marketSummary: [])
    }
    return Snapshot(generatedAt: nil, weather: nil, stocks: [], fxCrypto: [], marketSummary: [])
}

let snapshot = loadSnapshot()
let imageURL = URL(fileURLWithPath: backgroundPath)
guard let background = NSImage(contentsOf: imageURL) else { fatalError("Cannot load background: \(backgroundPath)") }
let image = NSImage(size: NSSize(width: 800, height: 1280))
image.lockFocus()
background.draw(in: NSRect(x: 0, y: 0, width: 800, height: 1280), from: .zero, operation: .copy, fraction: 1)

let fontDirectory = URL(fileURLWithPath: FileManager.default.currentDirectoryPath).appendingPathComponent("assets/fonts")
for file in [
    "PixelOperator.ttf", "PixelOperator-Bold.ttf",
    "PixelOperator8.ttf", "PixelOperator8-Bold.ttf",
    "PixelOperatorHB.ttf", "PixelOperatorHB8.ttf", "PixelOperatorHBSC.ttf",
    "PixelOperatorMono.ttf", "PixelOperatorMono-Bold.ttf", "PixelOperatorMono8.ttf", "PixelOperatorMono8-Bold.ttf", "PixelOperatorMonoHB.ttf", "PixelOperatorMonoHB8.ttf",
    "PixelOperatorSC.ttf", "PixelOperatorSC-Bold.ttf"
] {
    let url = fontDirectory.appendingPathComponent(file)
    CTFontManagerRegisterFontsForURL(url as CFURL, .process, nil)
}

let white = NSColor(calibratedWhite: 0.96, alpha: 1)
let muted = NSColor(calibratedRed: 0.62, green: 0.70, blue: 0.80, alpha: 1)
let cyan = NSColor(calibratedRed: 0.12, green: 0.95, blue: 0.98, alpha: 1)
let green = NSColor(calibratedRed: 0.30, green: 1.0, blue: 0.48, alpha: 1)
let amber = NSColor(calibratedRed: 1.0, green: 0.72, blue: 0.12, alpha: 1)

let glyphs: [Character: [String]] = [
    "A":["01110","10001","10001","11111","10001","10001","10001"], "B":["11110","10001","10001","11110","10001","10001","11110"],
    "C":["01111","10000","10000","10000","10000","10000","01111"], "D":["11110","10001","10001","10001","10001","10001","11110"],
    "E":["11111","10000","10000","11110","10000","10000","11111"], "F":["11111","10000","10000","11110","10000","10000","10000"],
    "G":["01111","10000","10000","10111","10001","10001","01111"], "H":["10001","10001","10001","11111","10001","10001","10001"],
    "I":["11111","00100","00100","00100","00100","00100","11111"], "J":["00111","00010","00010","00010","10010","10010","01100"],
    "K":["10001","10010","10100","11000","10100","10010","10001"], "L":["10000","10000","10000","10000","10000","10000","11111"],
    "M":["10001","11011","10101","10101","10001","10001","10001"], "N":["10001","11001","10101","10011","10001","10001","10001"],
    "O":["01110","10001","10001","10001","10001","10001","01110"], "P":["11110","10001","10001","11110","10000","10000","10000"],
    "Q":["01110","10001","10001","10001","10101","10010","01101"], "R":["11110","10001","10001","11110","10100","10010","10001"],
    "S":["01111","10000","10000","01110","00001","00001","11110"], "T":["11111","00100","00100","00100","00100","00100","00100"],
    "U":["10001","10001","10001","10001","10001","10001","01110"], "V":["10001","10001","10001","10001","10001","01010","00100"],
    "W":["10001","10001","10001","10101","10101","11011","10001"], "X":["10001","10001","01010","00100","01010","10001","10001"],
    "Y":["10001","10001","01010","00100","00100","00100","00100"], "Z":["11111","00001","00010","00100","01000","10000","11111"],
    "0":["01110","10001","10011","10101","11001","10001","01110"], "1":["00100","01100","00100","00100","00100","00100","01110"],
    "2":["01110","10001","00001","00010","00100","01000","11111"], "3":["11110","00001","00001","01110","00001","00001","11110"],
    "4":["00010","00110","01010","10010","11111","00010","00010"], "5":["11111","10000","10000","11110","00001","00001","11110"],
    "6":["01110","10000","10000","11110","10001","10001","01110"], "7":["11111","00001","00010","00100","01000","01000","01000"],
    "8":["01110","10001","10001","01110","10001","10001","01110"], "9":["01110","10001","10001","01111","00001","00001","01110"],
    ":":["00000","00100","00100","00000","00100","00100","00000"], ".":["00000","00000","00000","00000","00000","00110","00110"],
    "/":["00001","00010","00100","01000","10000","00000","00000"], "-":["00000","00000","00000","11111","00000","00000","00000"],
    "+":["00000","00100","00100","11111","00100","00100","00000"], "%":["11001","11010","00100","01000","10110","00110","00000"],
    ",":["00000","00000","00000","00000","00110","00100","01000"], " ":["00000","00000","00000","00000","00000","00000","00000"]
]

func draw(_ text: String, x: CGFloat, y: CGFloat, size: CGFloat, color: NSColor = white, bold: Bool = false) {
    let name: String
    if size >= 50 {
        name = "PixelOperatorHB8"
    } else if bold {
        name = "PixelOperatorMono-Bold"
    } else {
        name = "PixelOperator"
    }
    let selected = NSFont(name: name, size: size) ?? NSFont.monospacedSystemFont(ofSize: size, weight: bold ? .bold : .regular)
    (text as NSString).draw(at: NSPoint(x: x, y: y), withAttributes: [.font: selected, .foregroundColor: color])
}

func drawRight(_ text: String, rightX: CGFloat, y: CGFloat, size: CGFloat, color: NSColor = white, bold: Bool = false) {
    let name: String
    if size >= 50 {
        name = "PixelOperatorHB8"
    } else if bold {
        name = "PixelOperatorMono-Bold"
    } else {
        name = "PixelOperator"
    }
    let selected = NSFont(name: name, size: size) ?? NSFont.monospacedSystemFont(ofSize: size, weight: bold ? .bold : .regular)
    let attributes: [NSAttributedString.Key: Any] = [.font: selected, .foregroundColor: color]
    let width = (text as NSString).size(withAttributes: attributes).width
    (text as NSString).draw(at: NSPoint(x: rightX - width, y: y), withAttributes: attributes)
}

func drawImageModule(_ module: ImageModule) {
    guard module.type == "image", let asset = module.asset, let image = NSImage(contentsOfFile: asset) else { return }
    let target = NSRect(x: CGFloat(module.x), y: 1280 - CGFloat(module.y + module.h), width: CGFloat(module.w), height: CGFloat(module.h))
    let sourceAspect = image.size.width / max(image.size.height, 1)
    let targetAspect = target.width / max(target.height, 1)
    let fit = module.imageFit ?? "contain"
    var destination = target
    var sourceRect = NSRect(origin: .zero, size: image.size)
    if fit == "contain" {
        if sourceAspect > targetAspect {
            let height = target.width / sourceAspect
            destination.origin.y += (target.height - height) / 2
            destination.size.height = height
        } else {
            let width = target.height * sourceAspect
            destination.origin.x += (target.width - width) / 2
            destination.size.width = width
        }
    } else if fit == "cover" {
        if sourceAspect > targetAspect {
            sourceRect.size.width = image.size.height * targetAspect
            sourceRect.origin.x = (image.size.width - sourceRect.width) / 2
        } else {
            sourceRect.size.height = image.size.width / targetAspect
            sourceRect.origin.y = 0
        }
    }
    image.draw(in: destination, from: sourceRect, operation: .sourceOver, fraction: 1)
}

func drawCalendarModule(_ module: ImageModule) {
    let x = CGFloat(module.x)
    let y = 1280 - CGFloat(module.y + module.h)
    let width = CGFloat(module.w)
    let height = CGFloat(module.h)
    let calendar = Calendar(identifier: .gregorian)
    let columns = max(1, module.calendarLayout?.columns ?? 7)
    let rows = max(1, module.calendarLayout?.rows ?? 6)
    let baseSize = CGFloat(module.fontSize ?? 18)
    let titleSize = max(10, baseSize)
    let weekdaySize = max(8, baseSize * 0.72)
    let daySize = max(8, baseSize * 0.82)
    let fontName: String = {
        switch module.fontId ?? 144 {
        case 66: return "PixelOperatorMono"
        case 98: return "PixelOperator8"
        case 102: return "PixelOperatorHB"
        case 298: return "PixelOperatorSC"
        default: return "PixelOperator"
        }
    }()
    func drawCalendarText(_ text: String, centerX: CGFloat, y: CGFloat, size: CGFloat, color: NSColor, bold: Bool = false) {
        let selected = NSFont(name: fontName, size: size) ?? NSFont.monospacedSystemFont(ofSize: size, weight: bold ? .bold : .regular)
        let attributes: [NSAttributedString.Key: Any] = [.font: selected, .foregroundColor: color]
        let textWidth = (text as NSString).size(withAttributes: attributes).width
        (text as NSString).draw(at: NSPoint(x: centerX - textWidth / 2, y: y), withAttributes: attributes)
    }
    let now = Date()
    let monthFormatter = DateFormatter()
    monthFormatter.locale = Locale(identifier: "en_US_POSIX")
    monthFormatter.dateFormat = "LLLL"
    drawCalendarText(monthFormatter.string(from: now).uppercased(), centerX: x + width / 2, y: y + height - titleSize - 12, size: titleSize, color: NSColor.systemRed, bold: true)
    let cellWidth = width / CGFloat(columns)
    let weekdayY = y + height - titleSize - weekdaySize - 22
    for column in 0..<columns {
        let weekday = ["M", "T", "W", "T", "F", "S", "S"][column % 7]
        drawCalendarText(weekday, centerX: x + (CGFloat(column) + 0.5) * cellWidth, y: weekdayY, size: weekdaySize, color: cyan, bold: true)
    }
    let separatorY = weekdayY - 10
    let separator = NSBezierPath()
    separator.move(to: NSPoint(x: x + 4, y: separatorY))
    separator.line(to: NSPoint(x: x + width - 4, y: separatorY))
    cyan.withAlphaComponent(0.45).setStroke()
    separator.lineWidth = 1
    separator.stroke()
    guard let range = calendar.range(of: .day, in: .month, for: now), let first = calendar.date(from: calendar.dateComponents([.year, .month], from: now)) else { return }
    let weekday = calendar.component(.weekday, from: first)
    let mondayOffset = (weekday + 5) % 7
    let gridBottom = y + 10
    let gridTop = separatorY - 8
    let rowGap = max(2, daySize * 0.22)
    let cellHeight = max(12, (gridTop - gridBottom - rowGap * CGFloat(rows - 1)) / CGFloat(rows))
    for day in range {
        let index = mondayOffset + day - 1
        let column = index % columns
        let row = index / columns
        let cellCenterX = x + (CGFloat(column) + 0.5) * cellWidth
        let cellCenterY = gridTop - CGFloat(row) * (cellHeight + rowGap) - cellHeight / 2
        if day == calendar.component(.day, from: now) {
            NSColor.systemRed.setFill()
            let diameter = min(cellWidth * 0.58, cellHeight * 0.72)
            NSBezierPath(ovalIn: NSRect(x: cellCenterX - diameter / 2, y: cellCenterY - diameter / 2, width: diameter, height: diameter)).fill()
        }
        drawCalendarText(String(day), centerX: cellCenterX, y: cellCenterY - daySize * 0.34, size: daySize, color: day == calendar.component(.day, from: now) ? white : white, bold: true)
    }
}

struct WeatherStyleSpec {
    let title: NSColor
    let accent: NSColor
    let secondary: NSColor
    let temperature: NSColor
    let surface: NSColor?
    let border: NSColor?
    let radius: CGFloat
}

func weatherTemperature(_ value: Double?) -> String {
    guard let value else { return "—" }
    let rounded = Int(value.rounded())
    return rounded >= 0 ? "+\(rounded) C" : "\(rounded) C"
}

func weatherCondition(_ value: String?) -> String {
    let normalized = value?.trimmingCharacters(in: .whitespacesAndNewlines).uppercased()
    return normalized?.isEmpty == false ? normalized! : "—"
}

func weatherMetric(_ value: Double?, suffix: String) -> String {
    guard let value else { return "—" }
    return "\(Int(value.rounded()))\(suffix)"
}

func weatherDayLabel(_ date: String, index: Int) -> String {
    let formatter = DateFormatter()
    formatter.locale = Locale(identifier: "en_US_POSIX")
    formatter.dateFormat = "yyyy-MM-dd"
    guard let parsed = formatter.date(from: date) else { return ["TODAY", "TOM", "DAY 3"][min(index, 2)] }
    formatter.dateFormat = "EEE"
    return formatter.string(from: parsed).uppercased()
}

func weatherStyleSpec(_ style: String) -> WeatherStyleSpec {
    switch style {
    case "ios-native":
        return WeatherStyleSpec(
            title: NSColor(calibratedWhite: 0.06, alpha: 1),
            accent: NSColor(calibratedRed: 0.96, green: 0.70, blue: 0.02, alpha: 1),
            secondary: NSColor(calibratedWhite: 0.38, alpha: 1),
            temperature: NSColor(calibratedWhite: 0.04, alpha: 1),
            surface: NSColor(calibratedWhite: 1, alpha: 0.92),
            border: NSColor(calibratedWhite: 0.84, alpha: 1),
            radius: 20
        )
    case "glass":
        return WeatherStyleSpec(
            title: white,
            accent: NSColor(calibratedRed: 1.0, green: 0.83, blue: 0.35, alpha: 1),
            secondary: NSColor(calibratedRed: 0.90, green: 0.96, blue: 1.0, alpha: 1),
            temperature: white,
            surface: NSColor(calibratedRed: 0.26, green: 0.65, blue: 0.94, alpha: 0.42),
            border: NSColor(calibratedWhite: 1, alpha: 0.72),
            radius: 20
        )
    case "dark-neon":
        return WeatherStyleSpec(
            title: white,
            accent: cyan,
            secondary: NSColor(calibratedRed: 0.67, green: 0.45, blue: 1.0, alpha: 1),
            temperature: cyan,
            surface: NSColor(calibratedRed: 0.03, green: 0.07, blue: 0.13, alpha: 0.94),
            border: NSColor(calibratedRed: 0.10, green: 0.91, blue: 0.94, alpha: 1),
            radius: 18
        )
    case "editorial":
        return WeatherStyleSpec(
            title: NSColor(calibratedRed: 0.14, green: 0.13, blue: 0.12, alpha: 1),
            accent: NSColor(calibratedRed: 0.73, green: 0.32, blue: 0.20, alpha: 1),
            secondary: NSColor(calibratedRed: 0.40, green: 0.36, blue: 0.32, alpha: 1),
            temperature: NSColor(calibratedRed: 0.10, green: 0.08, blue: 0.06, alpha: 1),
            surface: NSColor(calibratedRed: 1.0, green: 0.98, blue: 0.93, alpha: 0.94),
            border: NSColor(calibratedRed: 0.73, green: 0.32, blue: 0.20, alpha: 1),
            radius: 18
        )
    case "cartoon-3d":
        return WeatherStyleSpec(
            title: NSColor(calibratedWhite: 1, alpha: 1),
            accent: NSColor(calibratedRed: 1.0, green: 0.82, blue: 0.20, alpha: 1),
            secondary: NSColor(calibratedRed: 0.90, green: 0.86, blue: 1.0, alpha: 1),
            temperature: white,
            surface: NSColor(calibratedRed: 0.52, green: 0.40, blue: 0.90, alpha: 0.92),
            border: NSColor(calibratedWhite: 1, alpha: 0.76),
            radius: 28
        )
    case "monochrome":
        return WeatherStyleSpec(
            title: NSColor(calibratedWhite: 0.02, alpha: 1),
            accent: NSColor(calibratedWhite: 0.02, alpha: 1),
            secondary: NSColor(calibratedWhite: 0.02, alpha: 1),
            temperature: NSColor(calibratedWhite: 0.02, alpha: 1),
            surface: NSColor(calibratedWhite: 1, alpha: 0.94),
            border: NSColor(calibratedWhite: 0.02, alpha: 1),
            radius: 18
        )
    default:
        return WeatherStyleSpec(title: cyan, accent: amber, secondary: muted, temperature: white, surface: nil, border: nil, radius: 0)
    }
}

func drawWeatherSurface(x: CGFloat, y: CGFloat, width: CGFloat, height: CGFloat, spec: WeatherStyleSpec) {
    guard let surface = spec.surface else { return }
    let rect = NSRect(x: x, y: y, width: width, height: height)
    let path = NSBezierPath(roundedRect: rect, xRadius: spec.radius, yRadius: spec.radius)
    surface.setFill()
    path.fill()
    if let border = spec.border {
        border.setStroke()
        path.lineWidth = 2
        path.stroke()
    }
}

func drawWeatherGlyph(x: CGFloat, y: CGFloat, size: CGFloat, color: NSColor, warm: NSColor) {
    let sunCenter = NSPoint(x: x + size * 0.68, y: y + size * 0.62)
    warm.setFill()
    NSBezierPath(ovalIn: NSRect(x: sunCenter.x - size * 0.16, y: sunCenter.y - size * 0.16, width: size * 0.32, height: size * 0.32)).fill()
    color.setStroke()
    let rays = stride(from: 0.0, to: Double.pi * 2, by: Double.pi / 4)
    for angle in rays {
        let inner = size * 0.22
        let outer = size * 0.31
        let start = NSPoint(x: sunCenter.x + CGFloat(cos(angle)) * inner, y: sunCenter.y + CGFloat(sin(angle)) * inner)
        let end = NSPoint(x: sunCenter.x + CGFloat(cos(angle)) * outer, y: sunCenter.y + CGFloat(sin(angle)) * outer)
        let path = NSBezierPath()
        path.lineWidth = max(2, size * 0.025)
        path.move(to: start)
        path.line(to: end)
        path.stroke()
    }
    color.setFill()
    let cloud = NSBezierPath()
    cloud.move(to: NSPoint(x: x + size * 0.18, y: y + size * 0.35))
    cloud.curve(to: NSPoint(x: x + size * 0.78, y: y + size * 0.35), controlPoint1: NSPoint(x: x + size * 0.22, y: y + size * 0.14), controlPoint2: NSPoint(x: x + size * 0.70, y: y + size * 0.12))
    cloud.curve(to: NSPoint(x: x + size * 0.48, y: y + size * 0.62), controlPoint1: NSPoint(x: x + size * 0.82, y: y + size * 0.55), controlPoint2: NSPoint(x: x + size * 0.72, y: y + size * 0.70))
    cloud.curve(to: NSPoint(x: x + size * 0.18, y: y + size * 0.35), controlPoint1: NSPoint(x: x + size * 0.34, y: y + size * 0.72), controlPoint2: NSPoint(x: x + size * 0.16, y: y + size * 0.54))
    cloud.close()
    cloud.fill()
}

func drawWeatherModule(_ module: ImageModule) {
    let x = CGFloat(module.x)
    let y = 1280 - CGFloat(module.y + module.h)
    let width = CGFloat(module.w)
    let height = CGFloat(module.h)
    let variant = module.variant ?? "square"
    let style = module.weatherStyle ?? "pixel"
    let size = CGFloat(module.fontSize ?? 22)
    let spec = weatherStyleSpec(style)
    let titleColor = spec.title
    let accentColor = spec.accent
    let secondaryColor = spec.secondary
    drawWeatherSurface(x: x, y: y, width: width, height: height, spec: spec)
    let weather = snapshot.weather
    let location = (weather?.location ?? "Stockholm").uppercased()
    let temperature = weatherTemperature(weather?.temperatureC)
    let condition = weatherCondition(weather?.condition)
    let feelsLike = weatherTemperature(weather?.feelsLikeC)
    let high = weatherTemperature(weather?.highC)
    let low = weatherTemperature(weather?.lowC)
    let humidity = weatherMetric(weather?.humidity, suffix: "%")
    let wind = weatherMetric(weather?.windSpeedKmh, suffix: " km/h")
    if variant != "wide" {
        draw(location, x: x + 12, y: y + height - size - 12, size: size, color: titleColor, bold: true)
    }
    if variant == "forecast" {
        let days = Array((weather?.forecast ?? []).prefix(3))
        let columns = days.enumerated().map { weatherDayLabel($0.element.date, index: $0.offset) }
        let values = days.map { weatherTemperature($0.highC) }
        let lows = days.map { weatherTemperature($0.lowC) }
        let fallbackColumns = ["TODAY", "TOM", "DAY 3"]
        let fallbackValues = [temperature, high, low]
        let fallbackLows = [low, low, low]
        let cellWidth = width / 3
        for index in 0..<3 {
            let center = x + (CGFloat(index) + 0.5) * cellWidth
            let dayLabel = index < columns.count ? columns[index] : fallbackColumns[index]
            let dayValue = index < values.count ? values[index] : fallbackValues[index]
            let dayLow = index < lows.count ? lows[index] : fallbackLows[index]
            draw(dayLabel, x: center - 24, y: y + height - size * 2.8, size: max(11, size * 0.68), color: accentColor, bold: true)
            drawWeatherGlyph(x: center - min(cellWidth * 0.16, 34), y: y + height * 0.38, size: min(cellWidth * 0.32, height * 0.26), color: accentColor, warm: amber)
            draw(dayValue, x: center - 30, y: y + height * 0.25, size: max(14, size * 0.96), color: style == "pixel" ? white : titleColor, bold: true)
            draw(dayLow, x: center - 25, y: y + 18, size: max(11, size * 0.62), color: secondaryColor)
        }
        return
    }
    if variant == "wide" {
        let wideBodySize = max(14, size * 0.72)
        let wideMetaSize = max(10, size * 0.48)
        let glyphSize = min(height * 0.56, 52)
        drawWeatherGlyph(x: x + 14, y: y + height * 0.28, size: glyphSize, color: accentColor, warm: amber)
        draw(temperature, x: x + 72, y: y + height / 2 - 8, size: max(22, size * 1.55), color: white, bold: true)
        draw("\(location) · \(condition)", x: x + width * 0.42, y: y + height / 2 + 8, size: wideBodySize, color: titleColor, bold: true)
        draw("FEELS \(feelsLike)  HUM \(humidity)  WIND \(wind)", x: x + width * 0.42, y: y + height / 2 - 16, size: wideMetaSize, color: secondaryColor)
        draw("H \(high)", x: x + width - 110, y: y + height / 2 + 8, size: max(12, size * 0.58), color: accentColor, bold: true)
        draw("L \(low)", x: x + width - 110, y: y + height / 2 - 16, size: max(12, size * 0.58), color: style == "calm" ? amber : accentColor, bold: true)
        return
    }
    let padding = max(12, size * 0.42)
    let conditionSize = max(16, size * 0.82)
    let footerSize = max(13, size * 0.62)
    let mainBaseline = y + height * 0.50
    let glyphSize = min(width * 0.22, height * 0.24)
    drawWeatherGlyph(x: x + width * 0.73, y: y + height * 0.40, size: glyphSize, color: accentColor, warm: style == "editorial" ? accentColor : amber)
    draw(temperature, x: x + padding, y: mainBaseline, size: max(22, size * 1.35), color: style == "pixel" ? white : spec.temperature, bold: true)
    draw(condition, x: x + padding, y: y + height * 0.27, size: conditionSize, color: titleColor, bold: true)
    draw("FEELS \(feelsLike)", x: x + padding, y: y + padding, size: footerSize, color: secondaryColor)
    draw("H \(high)  L \(low)", x: x + width * 0.52, y: y + padding, size: footerSize, color: secondaryColor)
}

func value(_ quote: Quote?) -> String {
    let symbol = quote?.symbol ?? ""
    let isSek = symbol.contains("SEK") || ["VOLV.B", "SAAB.B", "INVE.A"].contains(symbol)
    let currency = isSek ? "kr" : (symbol.contains("USD") || symbol == "NVDA" ? "$" : "")
    guard let number = quote?.value else { return currency.isEmpty ? "—" : "— \(currency)" }
    let numberText: String
    if number >= 10000 { numberText = String(format: "%.0f", number) }
    else if number >= 1000 { numberText = String(format: "%.2f", number) }
    else { numberText = String(format: "%.2f", number) }
    return currency == "$" ? "$\(numberText)" : "\(numberText)\(currency.isEmpty ? "" : " \(currency)")"
}

func change(_ quote: Quote?) -> String {
    guard let number = quote?.changePercent else { return "-" }
    return String(format: "%@%.2f%%", number >= 0 ? "+" : "-", abs(number))
}

func displayName(_ quote: Quote) -> String {
    if let name = quote.name, !name.isEmpty { return name }
    switch quote.symbol {
    case "EUR/SEK": return "Euro / SEK"
    case "EUR/USD": return "Euro / USD"
    default: return quote.symbol
    }
}

func sparkline(x: CGFloat, y: CGFloat, positive: Bool, color: NSColor) {
    let up: [[CGFloat]] = [[0.0,0.35],[0.12,0.55],[0.22,0.28],[0.34,0.72],[0.46,0.45],[0.58,0.82],[0.70,0.62],[0.82,0.94],[1.0,0.78]]
    let down: [[CGFloat]] = [[0.0,0.80],[0.14,0.66],[0.26,0.78],[0.38,0.48],[0.50,0.62],[0.62,0.30],[0.76,0.42],[0.88,0.15],[1.0,0.04]]
    let points = positive ? up : down
    let path = NSBezierPath()
    path.lineWidth = 3
    for (index, point) in points.enumerated() {
        let px = x + point[0] * 78
        let py = y + point[1] * 24
        if index == 0 { path.move(to: NSPoint(x: px, y: py)) }
        else { path.line(to: NSPoint(x: px, y: py)) }
    }
    color.setStroke()
    path.stroke()
}

let formatter = DateFormatter()
formatter.locale = Locale(identifier: "en_US_POSIX")
formatter.timeZone = TimeZone(identifier: "Europe/Stockholm")
formatter.dateFormat = "HH:mm"
let time = formatter.string(from: Date())
formatter.dateFormat = "EEE, MMM dd, yyyy"
let date = formatter.string(from: Date()).uppercased()

if slotIsVisible("network") {
    draw("↓  —", x: 180, y: 1240, size: 22, color: cyan, bold: true)
    draw("↑  —", x: 180, y: 1215, size: 22, color: cyan, bold: true)
}
if slotIsVisible("nas") {
    draw("ONLINE", x: 555, y: 1240, size: 22, color: green, bold: true)
    draw("0.00 TB / 0.00 TB (0.00%)", x: 555, y: 1215, size: 18, color: muted)
}

if includesStaticClock && slotIsVisible("time") {
    draw(time, x: 24, y: 1045, size: 72, color: white, bold: true)
}
if includesStaticClock && slotIsVisible("date") {
    draw(date, x: 42, y: 1005, size: 34, color: white, bold: true)
} else if !includesStaticClock && slotIsVisible("date") {
    // Static punctuation between live date elements: SAT, DEC 05, 2026.
    draw(",", x: 116, y: 1005, size: 28, color: white, bold: true)
    draw(",", x: 270, y: 1005, size: 28, color: white, bold: true)
}

func drawRows(_ rows: [Quote], x: CGFloat, rightX: CGFloat, y: CGFloat, color: NSColor) {
    let selected = Array(rows.prefix(4))
    for (index, row) in selected.enumerated() {
        let rowY = y - CGFloat(index) * 84
        draw(displayName(row), x: x, y: rowY, size: 36, color: white, bold: true)
        drawRight(value(row), rightX: rightX, y: rowY, size: 31, color: white, bold: true)
        draw(row.symbol, x: x, y: rowY - 34, size: 22, color: muted)
        drawRight(change(row), rightX: rightX, y: rowY - 34, size: 24, color: row.changePercent ?? 0 >= 0 ? color : amber, bold: true)
        sparkline(x: x + 140, y: rowY - 34, positive: (row.changePercent ?? 0) >= 0, color: row.changePercent ?? 0 >= 0 ? color : amber)
    }
}

for module in loadModules() {
    if module.type == "calendar" { drawCalendarModule(module) }
    else if module.type == "weather" { drawWeatherModule(module) }
    else { drawImageModule(module) }
}

if slotIsVisible("stocks") {
    drawRows(snapshot.stocks, x: 30, rightX: 374, y: 800, color: green)
}
if slotIsVisible("fxCrypto") {
    drawRows(snapshot.fxCrypto, x: 438, rightX: 770, y: 800, color: green)
}

if slotIsVisible("marketSummary") {
    for (index, row) in snapshot.marketSummary.prefix(3).enumerated() {
        let x = 58 + CGFloat(index) * 250
        draw(row.name ?? row.symbol, x: x, y: 355, size: 24, color: white, bold: true)
        draw(value(row), x: x, y: 322, size: 30, color: white, bold: true)
        draw(change(row), x: x, y: 290, size: 22, color: green, bold: true)
    }
}

image.unlockFocus()
guard let tiff = image.tiffRepresentation, let bitmap = NSBitmapImageRep(data: tiff), let jpeg = bitmap.representation(using: .jpeg, properties: [.compressionFactor: 0.92]) else {
    fatalError("Cannot encode JPEG")
}
try jpeg.write(to: URL(fileURLWithPath: outputPath))
print(outputPath)

