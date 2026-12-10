package com.pulsarkids.api.service.speech;

import com.pulsarkids.api.model.speech.SpeechFields;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.data.account.Parent;
import com.pulsarkids.api.data.marketing.Setting;
import com.pulsarkids.api.data.speech.TtsCache;
import com.pulsarkids.api.data.speech.TtsKey;
import com.pulsarkids.api.data.account.ParentRepository;
import com.pulsarkids.api.data.marketing.SettingRepository;
import com.pulsarkids.api.data.speech.TtsCacheRepository;
import com.pulsarkids.api.data.speech.TtsKeyRepository;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Lang;
import com.pulsarkids.api.model.speech.SpeechAudience;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Cloud voice (Google TTS): the stored keys, who each one serves, and the
 * phrases already spoken.
 *
 * Which key an account gets is decided in one place, `configOf`: the key
 * assigned to the account wins; otherwise the single GLOBAL key applies; and
 * `Parent.ttsOff` switches the account off regardless.
 *
 * The trial game (no account) has a key of its own, kept with the product's
 * settings (`wk_settings`, `trial_speech`): `{ enabled, key }`, the key
 * encrypted like the others.
 *
 * The voice is not chosen here: each language is read by its own voice
 * (`Lang.cloudVoice`), whatever key reads it (`docs/product/voice-guide.md`).
 */
@Service
@RequiredArgsConstructor
public class SpeechService {
  private final ParentRepository parents;
  private final TtsKeyRepository keys;
  private final TtsCacheRepository cache;
  private final SettingRepository settings;

  /** The setting the trial game's voice is kept in, and its fields. */
  public static final String TRIAL_SPEECH_KEY = "trial_speech";
  /** One running instance reads the trial's voice at most this often; a change shows within it. */
  private static final long TRIAL_TTL_MS = 30_000;

  private volatile TrialSpeech trial;
  private volatile long trialAt;

  /** The cloud voice an account actually gets. The key is still encrypted here. */
  public record Config(boolean enabled, String encryptedKey) {}

  @Transactional(readOnly = true)
  public Config configOf(int userId) {
    Parent parent = parents.findById(userId).orElse(null);
    if (parent == null) return new Config(false, null);
    TtsKey key = parent.getTtsKeyId() != null ? keys.findById(parent.getTtsKeyId()).orElse(null) : keys.findFirstByGlobalTrueOrderByIdAsc().orElse(null);
    String secret = key == null ? null : key.getEncryptedKey();
    return new Config(!parent.isTtsOff() && secret != null && !secret.isEmpty(), secret);
  }

  /** The voice of the trial game: switched on or not, and its key (encrypted; null when none was given). */
  public record TrialSpeech(boolean enabled, String encryptedKey) {
    /** It speaks: switched on, and there is a key to speak with. */
    public boolean live() {
      return enabled && encryptedKey != null && !encryptedKey.isEmpty();
    }
  }

  /** The trial game's voice, as the owner set it (read anew at most every 30 s). */
  @Transactional(readOnly = true)
  public TrialSpeech trialSpeech() {
    TrialSpeech kept = trial;
    if (kept != null && System.currentTimeMillis() - trialAt < TRIAL_TTL_MS) return kept;
    JsonNode stored = settings.findById(TRIAL_SPEECH_KEY).map((row) -> row.getValue()).orElse(null);
    String key = Json.text(Json.at(stored, Fields.KEY));
    TrialSpeech read = new TrialSpeech(Json.at(stored, Fields.ENABLED).asBoolean(false), key == null || key.isEmpty() ? null : key);
    trial = read;
    trialAt = System.currentTimeMillis();
    return read;
  }

  /** Switch the trial game's voice on or off; `encryptedKey` null keeps the stored key. */
  @Transactional
  public TrialSpeech saveTrialSpeech(boolean enabled, String encryptedKey) {
    trial = null;
    TrialSpeech before = trialSpeech();
    String key = encryptedKey != null ? encryptedKey : before.encryptedKey();
    ObjectNode value = Json.object();
    value.put(Fields.ENABLED, enabled);
    if (key != null) value.put(Fields.KEY, key);
    Setting row = settings.findById(TRIAL_SPEECH_KEY).orElseGet(() -> {
      Setting made = new Setting();
      made.setKey(TRIAL_SPEECH_KEY);
      return made;
    });
    row.setValue(value);
    row.setUpdatedAt(Instant.now());
    settings.save(row);
    trial = new TrialSpeech(enabled, key);
    trialAt = System.currentTimeMillis();
    return trial;
  }

  /**
   * Some key to ask Google with when no account is speaking (a phrase tried in
   * the admin panel): the global key, else the first one stored,
   * else the trial game's. Encrypted; null when there is none.
   */
  @Transactional(readOnly = true)
  public String anyKey(SpeechAudience who) {
    String trialKey = trialSpeech().encryptedKey();
    if (who == SpeechAudience.TRIAL && trialKey != null) return trialKey;
    TtsKey key = keys.findFirstByGlobalTrueOrderByIdAsc().orElseGet(() -> keys.findAllByOrderByIdAsc().stream().findFirst().orElse(null));
    return key != null ? key.getEncryptedKey() : trialKey;
  }

  /** One stored key by id (encrypted), for the admin's "test" button; null when there is none. */
  @Transactional(readOnly = true)
  public TtsKey key(int keyId) {
    return keys.findById(keyId).orElse(null);
  }

  @Transactional(readOnly = true)
  public String cachedSpeech(String hash) {
    return cache.findById(hash).map((row) -> row.getAudio()).orElse(null);
  }

  @Transactional
  public void cacheSpeech(String hash, String voice, String audio) {
    cache.insertIfAbsent(hash, voice, audio);
  }

  /** Every stored key (encrypted) with the accounts it is assigned to. */
  @Transactional(readOnly = true)
  public List<Map<String, Object>> listKeys() {
    List<Parent> assigned = parents.findByTtsKeyIdIsNotNull();
    List<Map<String, Object>> out = new ArrayList<>();
    for (TtsKey k : keys.findAllByOrderByIdAsc()) {
      out.add(Json.map(
          Fields.ID, k.getId(),
          SpeechFields.LABEL, k.getLabel(),
          SpeechFields.ENCRYPTED_KEY, k.getEncryptedKey(),
          SpeechFields.IS_GLOBAL, k.isGlobal(),
          Fields.CREATED_AT, Json.iso(k.getCreatedAt()),
          SpeechFields.ACCOUNT_IDS, assigned.stream().filter((p) -> k.getId().equals(p.getTtsKeyId())).map((p) -> p.getId()).toList()));
    }
    return out;
  }

  /**
   * Create (`id` null) or update a key and set who it serves, atomically.
   *   - `isGlobal: true`  → it becomes THE global key (any other loses the flag)
   *     and is detached from individual accounts.
   *   - `isGlobal: false` → it serves exactly `accountIds`; an account can hold
   *     one key, so assigning it here takes it away from whatever it had.
   * `encryptedKey` null keeps the stored secret. Returns the key id, or null
   * when `id` does not exist.
   */
  @Transactional
  public Integer saveKey(Integer id, String label, String encryptedKey, boolean isGlobal, Collection<Integer> accountIds) {
    TtsKey key;
    if (id == null) {
      key = new TtsKey();
    } else {
      key = keys.findById(id).orElse(null);
      if (key == null) return null;
    }
    key.setLabel(label);
    if (encryptedKey != null) key.setEncryptedKey(encryptedKey);
    key.setGlobal(isGlobal);
    Integer keyId = keys.saveAndFlush(key).getId();

    if (isGlobal) keys.clearGlobalExcept(keyId);

    Collection<Integer> ids = isGlobal ? List.of() : accountIds;
    if (ids.isEmpty()) {
      parents.unassignKey(keyId);
    } else {
      parents.unassignKeyExcept(keyId, ids);
      parents.assignKey(keyId, ids);
    }
    return keyId;
  }

  /** Remove a key; accounts that used it fall back to the global one. False for an unknown key. */
  @Transactional
  public boolean deleteKey(int keyId) {
    if (!keys.existsById(keyId)) return false;
    // wk_parents.tts_key_id is set to NULL by the table itself (ON DELETE SET NULL).
    keys.deleteById(keyId);
    return true;
  }
}
