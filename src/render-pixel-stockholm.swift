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
for file in ["PixelOperator.ttf", "PixelOperator-Bold.ttf", "PixelOperatorMono-Bold.ttf", "PixelOperatorMonoHB8.ttf", "PixelOperatorHB8.ttf"] {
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

draw("↓  —", x: 180, y: 1240, size: 22, color: cyan, bold: true)
draw("↑  —", x: 180, y: 1215, size: 22, color: cyan, bold: true)
draw("ONLINE", x: 555, y: 1240, size: 22, color: green, bold: true)
draw("0.00 TB / 0.00 TB (0.00%)", x: 555, y: 1215, size: 18, color: muted)

if includesStaticClock {
    draw(time, x: 24, y: 1045, size: 72, color: white, bold: true)
    draw(date, x: 42, y: 1005, size: 34, color: white, bold: true)
} else {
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

drawRows(snapshot.stocks, x: 30, rightX: 374, y: 800, color: green)
drawRows(snapshot.fxCrypto, x: 438, rightX: 770, y: 800, color: green)

for (index, row) in snapshot.marketSummary.prefix(3).enumerated() {
    let x = 58 + CGFloat(index) * 250
    draw(row.name ?? row.symbol, x: x, y: 355, size: 24, color: white, bold: true)
    draw(value(row), x: x, y: 322, size: 30, color: white, bold: true)
    draw(change(row), x: x, y: 290, size: 22, color: green, bold: true)
}

image.unlockFocus()
guard let tiff = image.tiffRepresentation, let bitmap = NSBitmapImageRep(data: tiff), let jpeg = bitmap.representation(using: .jpeg, properties: [.compressionFactor: 0.92]) else {
    fatalError("Cannot encode JPEG")
}
try jpeg.write(to: URL(fileURLWithPath: outputPath))
print(outputPath)

