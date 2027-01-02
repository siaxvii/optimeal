import ExpoModulesCore
import ImageIO
import Vision

/// Reads the text in a photo on the phone. Nothing is sent anywhere.
public class ReceiptTextModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ReceiptText")

    AsyncFunction("readLines") { (url: URL) throws -> [[String: Any]] in
      guard let source = CGImageSourceCreateWithURL(url as CFURL, nil),
        let image = CGImageSourceCreateImageAtIndex(source, 0, nil)
      else {
        throw UnreadablePhotoException()
      }

      let request = VNRecognizeTextRequest()
      request.recognitionLevel = .accurate
      request.recognitionLanguages = ["en-US"]
      // Receipts are full of short forms, such as SPNCH, that would be "corrected" to other words.
      request.usesLanguageCorrection = false
      try VNImageRequestHandler(cgImage: image, options: [:]).perform([request])

      let width = Double(image.width)
      let height = Double(image.height)
      return (request.results ?? []).compactMap { line -> [String: Any]? in
        guard let text = line.topCandidates(1).first?.string else {
          return nil
        }
        // Vision counts from the bottom, in parts of the photo. The app counts from the top, in pixels.
        return [
          "text": text,
          "startX": Double(line.topLeft.x + line.bottomLeft.x) / 2 * width,
          "startY": (1 - Double(line.topLeft.y + line.bottomLeft.y) / 2) * height,
          "endX": Double(line.topRight.x + line.bottomRight.x) / 2 * width,
          "endY": (1 - Double(line.topRight.y + line.bottomRight.y) / 2) * height
        ]
      }
    }
  }
}

internal final class UnreadablePhotoException: Exception {
  override var reason: String {
    "The photo could not be opened"
  }
}
