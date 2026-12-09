package com.pulsarkids.api.service.feedback;

import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.core.feedback.FeedbackRules;
import com.pulsarkids.api.common.json.Json;
import com.pulsarkids.api.data.feedback.Feedback;
import com.pulsarkids.api.data.feedback.FeedbackPartRepository;
import com.pulsarkids.api.data.feedback.FeedbackRepository;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.Lang;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Letters from the public site: the text is kept, the files wait here only until the email with them has left. */
@Service
@RequiredArgsConstructor
public class FeedbackService {
  private final FeedbackRepository letters;
  private final FeedbackPartRepository parts;

  /** The files a letter announced. */
  public static List<FeedbackRules.FileInfo> filesOf(Feedback letter) {
    List<FeedbackRules.FileInfo> files = new ArrayList<>();
    if (letter.getFiles() != null && letter.getFiles().isArray()) {
      for (JsonNode file : letter.getFiles()) files.add(new FeedbackRules.FileInfo(file.path(Fields.NAME).asText(), file.path(Fields.TYPE).asText(), file.path(Fields.SIZE).asLong()));
    }
    return files;
  }

  @Transactional(readOnly = true)
  public FeedbackRepository.Recent countRecent(String ipHash) {
    return letters.countRecent(ipHash);
  }

  /** Store a letter. `closed: false` leaves it open for its files to arrive. */
  @Transactional
  public Feedback create(FeedbackRules.Draft draft, boolean closed, String ipHash, String userAgent, Lang lang) {
    // Files nobody came back for (a failed delivery, a closed tab).
    parts.deleteStale();
    Feedback letter = new Feedback();
    letter.setKind(draft.kind().wire());
    letter.setLang(lang.getCode());
    letter.setMessage(draft.message());
    letter.setEmail(draft.email());
    letter.setFiles(Json.MAPPER.valueToTree(draft.files()));
    letter.setClosed(closed);
    letter.setIpHash(ipHash);
    letter.setUserAgent(userAgent);
    return letters.save(letter);
  }

  @Transactional(readOnly = true)
  public Feedback get(int id) {
    return letters.findById(id).orElse(null);
  }

  /** One base64 piece of an attached file; sending a piece again replaces it. */
  @Transactional
  public void savePart(int id, int fileNo, int partNo, String data) {
    parts.upsert(id, fileNo, partNo, data);
  }

  /** No more files will come. False when the letter was closed already. */
  @Transactional
  public boolean close(int id) {
    return letters.close(id) > 0;
  }

  /** The pieces of one attached file, in order (base64). */
  @Transactional(readOnly = true)
  public List<String> fileParts(int id, int fileNo) {
    return parts.piecesOf(id, fileNo);
  }

  /** The letter reached the mailbox (its files are dropped) or did not (`error`). */
  @Transactional
  public void markMailed(int id, String error) {
    if (error != null) {
      letters.setMailError(id, error.length() > 300 ? error.substring(0, 300) : error);
      return;
    }
    letters.markMailed(id, Instant.now());
    parts.deleteOf(id);
  }
}
