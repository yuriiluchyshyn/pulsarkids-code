package com.pulsarkids.api.mail.service.digest;

import com.pulsarkids.api.data.child.profile.Child;
import com.pulsarkids.api.data.child.progress.Milestone;
import com.pulsarkids.api.mail.core.Digest;
import com.pulsarkids.api.mail.core.DigestNarrativeEngine;
import java.util.List;
import java.util.Map;

/** A child's part of a letter. */
public record ChildWeek(Child child, Digest.Week week, Milestone goal, Digest.Snapshot now, Map<String, Integer> moved, List<DigestNarrativeEngine.Played> played, List<String> facts) {}
