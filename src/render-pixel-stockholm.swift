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

struct Snapshot: Decodable {
    let generatedAt: String?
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
        return (try? JSONDecoder().decode(Snapshot.self, from: data)) ?? Snapshot(generatedAt: nil, stocks: [], fxCrypto: [], marketSummary: [])
    }
    return Snapshot(generatedAt: nil, stocks: [], fxCrypto: [], marketSummary: [])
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

func drawWeatherModule(_ module: ImageModule) {
    let x = CGFloat(module.x)
    let y = 1280 - CGFloat(module.y + module.h)
    let width = CGFloat(module.w)
    let height = CGFloat(module.h)
    let variant = module.variant ?? "square"
    let style = module.weatherStyle ?? "pixel"
    let size = CGFloat(module.fontSize ?? 22)
    let titleColor = style == "calm" ? amber : (style == "minimal" ? white : (style == "terminal" ? NSColor(calibratedRed: 0.39, green: 0.85, blue: 1.0, alpha: 1) : (style == "cartoon" ? NSColor(calibratedRed: 1.0, green: 0.62, blue: 0.41, alpha: 1) : cyan)))
    let accentColor = style == "minimal" ? NSColor(calibratedRed: 0.49, green: 0.84, blue: 1.0, alpha: 1) : (style == "calm" ? NSColor(calibratedRed: 0.56, green: 0.85, blue: 0.96, alpha: 1) : (style == "terminal" ? green : (style == "cartoon" ? amber : amber)))
    let secondaryColor = style == "calm" ? NSColor(calibratedRed: 0.65, green: 0.73, blue: 0.78, alpha: 1) : (style == "terminal" ? NSColor(calibratedRed: 0.55, green: 0.85, blue: 0.76, alpha: 1) : (style == "cartoon" ? NSColor(calibratedRed: 0.56, green: 0.85, blue: 0.96, alpha: 1) : muted))
    draw("STOCKHOLM", x: x + 12, y: y + height - size - 12, size: size, color: titleColor, bold: true)
    if variant == "forecast" {
        let columns = ["THU", "FRI", "SAT"]
        let values = ["+4 C", "+6 C", "+3 C"]
        let cellWidth = width / 3
        for index in 0..<3 {
            let center = x + (CGFloat(index) + 0.5) * cellWidth
            draw(columns[index], x: center - 20, y: y + height - size * 2.8, size: max(10, size * 0.62), color: accentColor, bold: true)
            draw(values[index], x: center - 24, y: y + height / 2 - 4, size: max(12, size * 0.9), color: style == "pixel" ? white : titleColor, bold: true)
        }
        return
    }
    if variant == "wide" {
        draw("+4 C", x: x + 18, y: y + height / 2 - 8, size: max(20, size * 1.8), color: white, bold: true)
        draw("PARTLY CLOUDY", x: x + width * 0.42, y: y + height / 2 + 6, size: max(12, size * 0.72), color: titleColor, bold: true)
        draw("FEELS +2 C  HUM 72%  WIND 4 m/s", x: x + width * 0.42, y: y + height / 2 - 18, size: max(9, size * 0.48), color: secondaryColor)
        draw("H +6 C", x: x + width - 95, y: y + height / 2 + 6, size: max(10, size * 0.56), color: accentColor, bold: true)
        draw("L +1 C", x: x + width - 95, y: y + height / 2 - 18, size: max(10, size * 0.56), color: style == "calm" ? amber : accentColor, bold: true)
        return
    }
    draw("+4 C", x: x + width / 2 - 38, y: y + height / 2, size: max(20, size * 1.8), color: style == "pixel" ? white : titleColor, bold: true)
    draw("PARTLY CLOUDY", x: x + 28, y: y + 42, size: max(10, size * 0.62), color: titleColor, bold: true)
    draw("FEELS +2 C  H +6 C  L +1 C", x: x + 20, y: y + 20, size: max(8, size * 0.42), color: secondaryColor)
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

