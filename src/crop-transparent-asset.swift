import AppKit
import Foundation

let arguments = CommandLine.arguments
guard arguments.count == 3 else {
    fputs("Usage: crop-transparent-asset input.png output.png\n", stderr)
    exit(2)
}

let inputURL = URL(fileURLWithPath: arguments[1])
let outputURL = URL(fileURLWithPath: arguments[2])
guard let source = NSImage(contentsOf: inputURL),
      let cgImage = source.cgImage(forProposedRect: nil, context: nil, hints: nil),
      let bitmap = Optional(NSBitmapImageRep(cgImage: cgImage)),
      let data = bitmap.bitmapData else {
    fatalError("Cannot read image: \(inputURL.path)")
}

let width = bitmap.pixelsWide
let height = bitmap.pixelsHigh
let bytesPerPixel = max(1, bitmap.bitsPerPixel / 8)
let alphaOffset = bytesPerPixel - 1
let densityThreshold = max(1, Int(Double(width) * 0.02))
var minX = width
var minY = height
var maxX = -1
var maxY = -1

for y in 0..<height {
    var densePixels = 0
    for x in 0..<width {
        let alpha = data[y * bitmap.bytesPerRow + x * bytesPerPixel + alphaOffset]
        if alpha > 12 {
            densePixels += 1
            minX = min(minX, x)
            maxX = max(maxX, x)
        }
    }
    if densePixels >= densityThreshold {
        minY = min(minY, y)
        maxY = max(maxY, y)
    }
}

guard maxX >= minX, maxY >= minY else {
    fatalError("No visible content found in \(inputURL.path)")
}

let padding = 8
let cropRect = CGRect(
    x: max(0, minX - padding),
    y: max(0, minY - padding),
    width: min(width - max(0, minX - padding), maxX - minX + 1 + padding * 2),
    height: min(height - max(0, minY - padding), maxY - minY + 1 + padding * 2)
)
guard let cropped = cgImage.cropping(to: cropRect) else { fatalError("Cannot crop image") }
let output = NSBitmapImageRep(cgImage: cropped)
guard let png = output.representation(using: .png, properties: [:]) else { fatalError("Cannot encode PNG") }
try png.write(to: outputURL)
print("\(outputURL.path) \(Int(cropRect.width))x\(Int(cropRect.height))")
