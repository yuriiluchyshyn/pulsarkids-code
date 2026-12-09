package com.pulsarkids.api.web.speech;
import com.pulsarkids.api.http.Routes;
import com.pulsarkids.api.http.Requests;
import com.pulsarkids.api.http.ApiController;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.common.security.Secrets;
import com.pulsarkids.api.core.speech.Tts;
import com.pulsarkids.api.data.speech.TtsKey;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.speech.SpeechScope;
import com.pulsarkids.api.model.Text;
import com.pulsarkids.api.model.Wire;
import com.pulsarkids.api.service.schema.SchemaService;
import com.pulsarkids.api.service.speech.SpeechService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Admin: Google Speech keys →
 *   GET    /api/admin/speech                 all keys + who each one serves
 *   POST   /api/admin/speech  { label, key, scope, accountIds }
 *   PUT    /api/admin/speech  { id, label, key?, scope, accountIds }
 *   DELETE /api/admin/speech?id=…
 *   POST   /api/admin/speech?test=1  { keyId | trial: true, text?, lang? }   try a stored key (or the trial
 *          game's) — on a sample phrase, or on `text` read in `lang`
 * A key has no voice: each language is read by its own (`Lang.cloudVoice`).
 * `scope`: "global" (serves every account; there is one global key at a time)
 * or "accounts" (serves exactly `accountIds`). Requires `x-admin-key`.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Routes.ADMIN_SPEECH)
public class AdminSpeechController extends ApiController {
  private final SpeechService speech;
  private final SchemaService schema;

  /** Never send a stored key back — only its last 4 characters. */
  private List<Map<String, Object>> keys() {
    List<Map<String, Object>> out = new ArrayList<>();
    for (Map<String, Object> key : speech.listKeys()) {
      String plain = Secrets.decrypt((String) key.remove(Fields.ENCRYPTED_KEY));
      key.put(Fields.KEY_HINT, plain == null || plain.isEmpty() ? "" : "…" + plain.substring(Math.max(0, plain.length() - 4)));
      // False when the secret can no longer be decrypted (SECRETS_KEY changed).
      key.put(Fields.READABLE, plain != null && !plain.isEmpty());
      out.add(key);
    }
    return out;
  }

  @GetMapping
  public ResponseEntity<Object> list(HttpServletRequest request) {
    Requests.requireAdmin(request);
    schema.ensure();
    return ok(Fields.KEYS, keys());
  }

  @PostMapping
  public ResponseEntity<Object> create(
      HttpServletRequest request, @RequestParam(name = Fields.TEST, required = false) String test, @RequestBody(required = false) JsonNode body) {
    Requests.requireAdmin(request);
    schema.ensure();
    if (test != null && !test.isEmpty()) return testKey(body);
    return save(body, true);
  }

  @PutMapping
  public ResponseEntity<Object> update(HttpServletRequest request, @RequestBody(required = false) JsonNode body) {
    Requests.requireAdmin(request);
    schema.ensure();
    return save(body, false);
  }

  @DeleteMapping
  public ResponseEntity<Object> delete(HttpServletRequest request, @RequestParam(name = Fields.ID, required = false) String rawId) {
    Requests.requireAdmin(request);
    schema.ensure();
    double id = Json.number(rawId);
    if (rawId == null || Double.isNaN(id) || id != Math.rint(id)) return refuse(ApiError.INVALID_ID);
    if (!speech.deleteKey((int) id)) return refuse(ApiError.KEY_NOT_FOUND);
    return ok(Fields.KEYS, keys());
  }

  /**
   * Try a stored key. Always calls Google (no cache) so a bad key shows up
   * immediately: `{ ok: true, audio }` or `{ ok: false, error, detail }` with
   * Google's reason.
   */
  private ResponseEntity<Object> testKey(JsonNode body) {
    boolean trial = Json.at(body, Fields.TRIAL).asBoolean(false);
    Lang lang = Wire.of(Lang.class, Json.at(body, Fields.LANG), Lang.DEFAULT);
    String apiKey;
    if (trial) {
      apiKey = Secrets.decrypt(speech.trialSpeech().encryptedKey());
    } else {
      JsonNode keyId = Json.at(body, Fields.KEY_ID);
      if (!Json.isInt(keyId)) return refuse(ApiError.INVALID_ID);
      TtsKey key = speech.key((int) Json.intOf(keyId));
      apiKey = key == null ? null : Secrets.decrypt(key.getEncryptedKey());
    }
    if (apiKey == null || apiKey.isEmpty()) return ok(Fields.OK, false, Fields.ERROR, ApiError.NO_KEY.getCode(), Fields.DETAIL, messages.of(ApiError.NO_KEY));

    String raw = Json.text(Json.at(body, Fields.TEXT));
    String text = raw == null ? "" : raw.replaceAll("(?U)\\s+", " ").strip();
    if (Tts.lengthOf(text) > Tts.MAX_TTS_CHARS) return refuse(ApiError.INVALID_TEXT);
    // Read as the game reads `lang`: by that language's own voice.
    try {
      String said = text.isEmpty() ? messages.of(Text.SPEECH_SAMPLE, lang) : text;
      return ok(Fields.OK, true, Fields.AUDIO, Tts.synthesize(apiKey, lang.getCloudVoice(), said));
    } catch (Tts.Failed err) {
      return ok(Fields.OK, false, Fields.ERROR, err.getError().getCode(), Fields.DETAIL, err.getMessage());
    }
  }

  private ResponseEntity<Object> save(JsonNode body, boolean creating) {
    JsonNode id = Json.at(body, Fields.ID);
    if (!creating && !Json.isInt(id)) return refuse(ApiError.INVALID_ID);

    String rawKey = Json.text(Json.at(body, Fields.KEY));
    String secret = rawKey == null ? "" : rawKey.strip();
    if (secret.length() > 200 || (creating && secret.isEmpty())) return refuse(ApiError.INVALID_KEY);

    SpeechScope scope = Wire.of(SpeechScope.class, Json.at(body, Fields.SCOPE));
    if (scope == null) return refuse(ApiError.INVALID_SCOPE);
    List<Integer> ids = new ArrayList<>();
    JsonNode accountIds = Json.at(body, Fields.ACCOUNT_IDS);
    if (accountIds.isArray()) {
      for (JsonNode accountId : accountIds) {
        if (!Json.isInt(accountId)) return refuse(ApiError.INVALID_ACCOUNT_IDS);
        ids.add((int) Json.intOf(accountId));
      }
    }

    String rawLabel = Json.text(Json.at(body, Fields.LABEL));
    String label = rawLabel == null ? "" : rawLabel.strip();
    if (label.length() > 80) label = label.substring(0, 80);

    Integer savedId = speech.saveKey(
        creating ? null : (int) Json.intOf(id),
        label,
        secret.isEmpty() ? null : Secrets.encrypt(secret),
        scope == SpeechScope.GLOBAL,
        ids);
    if (savedId == null) return refuse(ApiError.KEY_NOT_FOUND);
    return ok(Fields.ID, savedId, Fields.KEYS, keys());
  }
}
