package com.pulsarkids.api.web.speech;
import com.pulsarkids.api.model.speech.SpeechFields;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.http.ApiController;

import com.pulsarkids.api.model.HttpError;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.security.Auth;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.core.speech.Reading;
import com.pulsarkids.api.common.security.Secrets;
import com.pulsarkids.api.core.speech.Stt;
import com.pulsarkids.api.data.child.progress.ChildTreasure;
import com.pulsarkids.api.data.child.profile.ChildRepository;
import com.pulsarkids.api.data.child.progress.ChildTreasureRepository;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.speech.ReadingStage;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.service.speech.SpeechService;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * Reading aloud («Читайко», Game Spec & Speech Architecture v1.0 §2.2, §6.2) →
 *   POST /api/v1/speech/evaluate-reading   multipart: audio (16 kHz mono 16-bit PCM), expected, stage, syllables?, accepted?, lang?, childId?
 *   → { status: CORRECT | PARTIAL_ERROR | RETRY_AUDIO, transcript, segments: [{ text, correct, heard }] }
 *
 * Only for a child whose parent allowed the microphone in the cabinet («Доступність» — `mic:on` among the child's
 * treasures): the child's voice is personal data (GDPR-K, COPPA). A child's session names its child; a parent's
 * session names one of its children in `childId`. The recording lives in this request's memory only: it goes to
 * Google Speech-to-Text and is dropped — never written to the database, a file or a log. The words the child is
 * told are made by the game from `segments`, in the game's language.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.V1_SPEECH)
public class SpeechController extends ApiController {
  /** The parent allowed the microphone (`game/src/core/child/store/useGameStore.ts`, `MIC_ON`). */
  static final String MIC_ON = "mic:on";

  private final SpeechService speech;
  private final ChildRepository children;
  private final ChildTreasureRepository treasures;

  @PostMapping(Routes.EVALUATE_READING)
  public ResponseEntity<Object> evaluate(
      HttpServletRequest request,
      @RequestParam(SpeechFields.AUDIO) MultipartFile audio,
      @RequestParam(SpeechFields.EXPECTED) String expected,
      @RequestParam(SpeechFields.STAGE) String stage,
      @RequestParam(value = SpeechFields.SYLLABLES, required = false) String syllables,
      @RequestParam(value = SpeechFields.ACCEPTED, required = false) String accepted,
      @RequestParam(value = Fields.LANG, required = false) String lang,
      @RequestParam(value = Fields.CHILD_ID, required = false) String childId) throws Stt.Failed, IOException {
    Auth.User user = Requests.requireUser(request);
    String child = user.childId() != null ? user.childId() : childId;
    if (child == null || (user.childId() == null && !children.existsByIdAndParentId(child, (int) user.id()))) throw new HttpError(ApiError.CHILD_NOT_FOUND);
    if (!treasures.existsById(new ChildTreasure.Key(child, MIC_ON))) throw new HttpError(ApiError.MIC_NOT_ALLOWED);
    if (audio.isEmpty() || audio.getSize() > Stt.MAX_AUDIO_BYTES) throw new HttpError(ApiError.INVALID_AUDIO);
    ReadingStage what = Wire.of(ReadingStage.class, stage);
    if (what == null || expected.isBlank()) throw new HttpError(ApiError.INVALID_REQUEST);

    SpeechService.Config config = speech.configOf((int) user.id());
    String apiKey = config.enabled() ? Secrets.decrypt(config.encryptedKey()) : null;
    if (apiKey == null || apiKey.isEmpty()) throw new HttpError(ApiError.TTS_DISABLED);

    List<String> parts = listOf(syllables);
    List<String> forms = listOf(accepted);
    List<String> phrases = new ArrayList<>(List.of(expected));
    phrases.addAll(forms);
    Lang found = Wire.of(Lang.class, lang);
    Lang language = found == null ? Lang.DEFAULT : found;
    List<String> heard = Stt.recognize(apiKey, audio.getBytes(), language, phrases);
    Reading.Result result = Reading.evaluate(what, expected, parts, forms, heard);
    return ok(
        Fields.STATUS, result.status().wire(),
        SpeechFields.TRANSCRIPT, result.transcript(),
        SpeechFields.SEGMENTS, result.segments().stream().map((s) -> Json.map(SpeechFields.TEXT, s.text(), SpeechFields.CORRECT, s.correct(), SpeechFields.HEARD, s.heard())).toList());
  }

  @ExceptionHandler(Stt.Failed.class)
  public ResponseEntity<Object> notHeard(Stt.Failed err) {
    // Never the recording, never the text — only why the service failed.
    log.error("[stt] failed: {} {}", err.error().getCode(), err.getMessage());
    return refuse(err.error());
  }

  /** A JSON list of strings sent as one form field; nothing — an empty list. */
  private static List<String> listOf(String json) {
    if (json == null || json.isBlank()) return List.of();
    List<String> out = new ArrayList<>();
    try {
      JsonNode node = Json.MAPPER.readTree(json);
      for (JsonNode item : node) if (item.isTextual()) out.add(item.asText());
    } catch (IOException err) {
      throw new HttpError(ApiError.INVALID_REQUEST);
    }
    return out;
  }
}
