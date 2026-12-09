package com.pulsarkids.api.core.speech;

import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.env.Vars;
import com.pulsarkids.api.common.json.Json;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Lang;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * Google Cloud Speech-to-Text (v1 `speech:recognize`) — what a child read aloud, heard on the server only, so the key
 * never reaches a browser and the recording never leaves the memory of this request (it is not stored anywhere).
 * The same Google Cloud key as the voice (`Tts`); the project must have the Speech-to-Text API on.
 *
 * The game sends raw 16-bit PCM, 16 kHz, mono (`LINEAR16`) — every browser can record it, iPhones included. The
 * expected text and its accepted forms go along as a phrase hint (`speechContexts`, boost 20), so the service checks
 * whether the child said this text rather than guessing another word that sounds alike.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Stt {
  private static final String GOOGLE_URL = "https://speech.googleapis.com/v1/speech:recognize";
  private static final String API_KEY_HEADER = "X-Goog-Api-Key";
  private static final String CONTENT_TYPE = "Content-Type";
  private static final String JSON_TYPE = "application/json";
  private static final String CONFIG = "config";
  private static final String ENCODING = "encoding";
  private static final String LINEAR16 = "LINEAR16";
  private static final String SAMPLE_RATE = "sampleRateHertz";
  private static final String LANGUAGE_CODE = "languageCode";
  private static final String MAX_ALTERNATIVES = "maxAlternatives";
  private static final String SPEECH_CONTEXTS = "speechContexts";
  private static final String PHRASES = "phrases";
  private static final String BOOST = "boost";
  private static final String AUDIO = "audio";
  private static final String CONTENT = "content";
  private static final String RESULTS = "results";
  private static final String ALTERNATIVES = "alternatives";
  private static final String TRANSCRIPT = "transcript";
  private static final String ERROR = "error";
  private static final String MESSAGE = "message";
  private static final String SPACE = " ";
  private static final String NOTHING = "";
  /** The sample rate the game records at. */
  public static final int SAMPLE_RATE_HZ = 16_000;
  /** Up to this many versions of what was heard. */
  private static final int ALTERNATIVES_WANTED = 3;
  private static final double PHRASE_BOOST = 20;
  /** A recording longer than this many bytes (≈ 15 s of 16 kHz PCM) is not a child reading one task. */
  public static final int MAX_AUDIO_BYTES = 500_000;

  private static final HttpClient HTTP = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

  /** Why nothing was heard: the reason for the client, Google's own words as the message. */
  public static final class Failed extends Exception {
    private final transient ApiError error;

    public Failed(ApiError error, String message) {
      super(message);
      this.error = error;
    }

    public ApiError error() {
      return error;
    }
  }

  private static String endpoint() {
    return Env.get(Vars.GOOGLE_STT_ENDPOINT, GOOGLE_URL);
  }

  /** What was heard in `pcm`: the versions the service offers, the likeliest first (empty: nothing heard). */
  public static List<String> recognize(String apiKey, byte[] pcm, Lang lang, List<String> phrases) throws Failed {
    String payload = Json.write(Json.map(
        CONFIG, Json.map(
            ENCODING, LINEAR16,
            SAMPLE_RATE, SAMPLE_RATE_HZ,
            LANGUAGE_CODE, lang.getCloudLocales().get(0),
            MAX_ALTERNATIVES, ALTERNATIVES_WANTED,
            SPEECH_CONTEXTS, List.of(Json.map(PHRASES, phrases, BOOST, PHRASE_BOOST))),
        AUDIO, Json.map(CONTENT, Base64.getEncoder().encodeToString(pcm))));
    HttpResponse<String> res;
    try {
      HttpRequest request = HttpRequest.newBuilder(URI.create(endpoint()))
          .timeout(Duration.ofSeconds(15))
          .header(CONTENT_TYPE, JSON_TYPE)
          .header(API_KEY_HEADER, apiKey)
          .POST(HttpRequest.BodyPublishers.ofString(payload, StandardCharsets.UTF_8))
          .build();
      res = HTTP.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
    } catch (InterruptedException err) {
      Thread.currentThread().interrupt();
      throw new Failed(ApiError.SPEECH_FAILED, String.valueOf(err.getMessage()));
    } catch (Exception err) {
      throw new Failed(ApiError.SPEECH_FAILED, String.valueOf(err.getMessage()));
    }
    JsonNode data;
    try {
      data = Json.MAPPER.readTree(res.body());
    } catch (Exception err) {
      data = Json.object();
    }
    if (res.statusCode() / 100 != 2) {
      String reason = Json.text(Json.at(Json.at(data, ERROR), MESSAGE));
      throw new Failed(ApiError.SPEECH_FAILED, reason == null ? "HTTP " + res.statusCode() : reason);
    }
    return versionsOf(data);
  }

  /**
   * The versions of a recognition: the n-th alternative of every result, joined (a long sentence may come in several
   * results); results with fewer alternatives lend their first.
   */
  static List<String> versionsOf(JsonNode data) {
    List<String> out = new ArrayList<>();
    JsonNode results = Json.at(data, RESULTS);
    for (int n = 0; n < ALTERNATIVES_WANTED; n++) {
      StringBuilder text = new StringBuilder();
      boolean any = false;
      for (JsonNode result : results) {
        JsonNode alts = Json.at(result, ALTERNATIVES);
        if (alts.size() == 0) continue;
        JsonNode alt = alts.size() > n ? alts.get(n) : alts.get(0);
        any |= alts.size() > n;
        String t = Json.text(Json.at(alt, TRANSCRIPT));
        if (t != null && !t.isBlank()) text.append(text.isEmpty() ? NOTHING : SPACE).append(t.strip());
      }
      if ((n == 0 || any) && !text.isEmpty()) out.add(text.toString());
    }
    return out;
  }
}
