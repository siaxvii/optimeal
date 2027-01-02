package expo.modules.receipttext

import android.net.Uri
import com.google.android.gms.tasks.Task
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.Text
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

/** Reads the text in a photo on the phone. The photo is not sent anywhere. */
class ReceiptTextModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ReceiptText")

    AsyncFunction("readLines") Coroutine { uri: Uri ->
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
      val image = withContext(Dispatchers.IO) { InputImage.fromFilePath(context, uri) }
      val recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
      try {
        recognizer.process(image).await().textBlocks.flatMap { it.lines }.mapNotNull { toMap(it) }
      } finally {
        recognizer.close()
      }
    }
  }

  private fun toMap(line: Text.Line): Map<String, Any>? {
    // In order: top left, top right, bottom right, bottom left.
    val corners = line.cornerPoints ?: return null
    if (corners.size < 4) return null
    return mapOf(
      "text" to line.text,
      "startX" to (corners[0].x + corners[3].x) / 2.0,
      "startY" to (corners[0].y + corners[3].y) / 2.0,
      "endX" to (corners[1].x + corners[2].x) / 2.0,
      "endY" to (corners[1].y + corners[2].y) / 2.0
    )
  }

  private suspend fun <T> Task<T>.await(): T = suspendCancellableCoroutine { continuation ->
    addOnSuccessListener { result -> continuation.resume(result) }
    addOnFailureListener { error -> continuation.resumeWithException(error) }
    addOnCanceledListener { continuation.cancel() }
  }
}
