package com.pulsarkids.api.core.speech;

import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.env.Vars;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.security.Secrets;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.model.ApiError;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * Google Cloud Text-to-Speech (natural voice) — server side only, so the API
 * key never reaches a browser.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Tts {
  /** Google Cloud Text-to-Speech: its address and the fields of a request and an answer. */
  private static final String GOOGLE_URL = "https://texttospeech.googleapis.com/v1/text:synthesize";
  private static final String INPUT = "input";
  private static final String TEXT = "text";
  private static final String SSML = "ssml";
  private static final String VOICE = "voice";
  private static final String LANGUAGE_CODE = "languageCode";
  private static final String NAME = "name";
  private static final String AUDIO_CONFIG = "audioConfig";
  private static final String AUDIO_ENCODING = "audioEncoding";
  private static final String MP3 = "MP3";
  private static final String SPEAKING_RATE_FIELD = "speakingRate";
  private static final String AUDIO_CONTENT = "audioContent";
  private static final String ERROR = "error";
  private static final String REASON = "message";
  private static final String API_KEY_HEADER = "X-Goog-Api-Key";
  private static final String CONTENT_TYPE = "Content-Type";
  private static final String JSON_TYPE = "application/json";

  public static final int MAX_TTS_CHARS = 400;
  /** How many phrases one visitor of the trial game may have made anew (not from the cache) in an hour. */
  public static final int TRIAL_PHRASES_PER_HOUR = 300;
  /** The mark of a stressed vowel the game puts into a phrase for the voice (U+0301). */
  private static final String STRESS = "́";
  /** Slightly slower than normal — clearer for small listeners. */
  private static final double SPEAKING_RATE = 0.95;

  private static final HttpClient HTTP = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

  /** Speech that could not be made: `error` is the reason for the client, the message Google's own explanation. */
  @Getter
  public static final class Failed extends Exception {
    private final ApiError error;

    public Failed(ApiError error, String message) {
      super(message);
      this.error = error;
    }
  }

  private static String endpoint() {
    return Env.get(Vars.GOOGLE_TTS_ENDPOINT, GOOGLE_URL);
  }

  /** The length of a phrase as it is read: the stress marks are not letters. */
  public static int lengthOf(String text) {
    return text.replace(STRESS, "").length();
  }

  /**
   * What Google is handed for `text`: the phrase with its pauses (`Pauses`) —
   * SSML for a voice that keeps them, plain text with stronger marks for a Chirp voice.
   */
  public static String said(String voice, String text) {
    return Pauses.keepsBreaks(voice) ? Pauses.ssml(text) : Pauses.stronger(text);
  }

  /**
   * Cache identity of one spoken phrase: of what Google is actually handed, so
   * a change of how pauses are made is spoken anew (a phrase that comes out the
   * same keeps the identity the Node API gave it).
   */
  public static String hash(String voice, String text) {
    return Secrets.sha256Hex(voice + "|" + SPEAKING_RATE + "|" + said(voice, text));
  }

  /** Synthesises `text` → base64 MP3. */
  public static String synthesize(String apiKey, String voice, String text) throws Failed {
    String[] pieces = voice.split("-");
    String languageCode = pieces.length >= 2 ? pieces[0] + "-" + pieces[1] : voice;
    String payload = Json.write(Json.map(
        INPUT, Json.map(Pauses.keepsBreaks(voice) ? SSML : TEXT, said(voice, text)),
        VOICE, Json.map(LANGUAGE_CODE, languageCode, NAME, voice),
        AUDIO_CONFIG, Json.map(AUDIO_ENCODING, MP3, SPEAKING_RATE_FIELD, SPEAKING_RATE)));

    HttpResponse<String> res;
    try {
      HttpRequest request = HttpRequest.newBuilder(URI.create(endpoint()))
          .timeout(Duration.ofSeconds(10))
          .header(CONTENT_TYPE, JSON_TYPE)
          .header(API_KEY_HEADER, apiKey)
          .POST(HttpRequest.BodyPublishers.ofString(payload, StandardCharsets.UTF_8))
          .build();
      res = HTTP.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
    } catch (InterruptedException err) {
      Thread.currentThread().interrupt();
      throw new Failed(ApiError.TTS_UNREACHABLE, String.valueOf(err.getMessage()));
    } catch (Exception err) {
      throw new Failed(ApiError.TTS_UNREACHABLE, String.valueOf(err.getMessage()));
    }

    JsonNode data;
    try {
      data = Json.MAPPER.readTree(res.body());
    } catch (Exception err) {
      data = Json.object();
    }
    String audio = Json.text(Json.at(data, AUDIO_CONTENT));
    boolean ok = res.statusCode() / 100 == 2;
    if (!ok || audio == null || audio.isEmpty()) {
      String reason = Json.text(Json.at(Json.at(data, ERROR), REASON));
      if (reason == null) reason = "HTTP " + res.statusCode();
      throw new Failed(res.statusCode() == 400 || res.statusCode() == 403 ? ApiError.TTS_KEY_REJECTED : ApiError.TTS_FAILED, reason);
    }
    return audio;
  }
}
