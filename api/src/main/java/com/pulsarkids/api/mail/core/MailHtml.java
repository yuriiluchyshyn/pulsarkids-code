package com.pulsarkids.api.mail.core;

import java.util.List;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The HTML of our letters: one plain, narrow column that every mail client shows the same — inline styles only, no
 * pictures to fetch (nothing is loaded from anywhere when a letter is opened). The text twin is sent beside it.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class MailHtml {
  /** A block of a letter: a heading, a paragraph, a list of lines, a button, small print. */
  public sealed interface Block permits Heading, Para, Lines, Button, Small {}

  public record Heading(String text) implements Block {}

  public record Para(String text) implements Block {}

  public record Lines(List<String> lines) implements Block {}

  public record Button(String label, String url) implements Block {}

  public record Small(String text, String linkLabel, String url) implements Block {}

  public static String escape(String text) {
    if (text == null) return "";
    StringBuilder out = new StringBuilder(text.length() + 16);
    for (char c : text.toCharArray()) {
      switch (c) {
        case '&' -> out.append("&amp;");
        case '<' -> out.append("&lt;");
        case '>' -> out.append("&gt;");
        case '"' -> out.append("&quot;");
        case '\'' -> out.append("&#39;");
        default -> out.append(c);
      }
    }
    return out.toString();
  }

  public static String page(String lang, String title, List<Block> blocks) {
    StringBuilder body = new StringBuilder();
    for (Block block : blocks) {
      switch (block) {
        case Heading h -> body.append("<h2 style=\"margin:28px 0 8px;font-size:20px;color:#2b1e5c\">").append(escape(h.text())).append("</h2>");
        case Para p -> body.append("<p style=\"margin:0 0 14px;font-size:16px;line-height:1.5\">").append(escape(p.text())).append("</p>");
        case Lines l -> {
          body.append("<ul style=\"margin:0 0 14px;padding-left:20px;font-size:16px;line-height:1.6\">");
          for (String line : l.lines()) body.append("<li>").append(escape(line)).append("</li>");
          body.append("</ul>");
        }
        case Button b -> body.append("<p style=\"margin:24px 0\"><a href=\"").append(escape(b.url()))
            .append("\" style=\"display:inline-block;padding:12px 22px;border-radius:12px;background:#6c4cf1;color:#ffffff;text-decoration:none;font-weight:bold\">")
            .append(escape(b.label())).append("</a></p>");
        case Small s -> body.append("<p style=\"margin:8px 0 0;font-size:12px;color:#777\">").append(escape(s.text()))
            .append(s.url() == null ? "" : " <a href=\"" + escape(s.url()) + "\" style=\"color:#777\">" + escape(s.linkLabel()) + "</a>").append("</p>");
      }
    }
    return "<!doctype html><html lang=\"" + escape(lang) + "\"><head><meta charset=\"utf-8\"><title>" + escape(title) + "</title></head>"
        + "<body style=\"margin:0;padding:24px;background:#f5f3ff;font-family:Arial,Helvetica,sans-serif;color:#222\">"
        + "<div style=\"max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;padding:24px 28px\">"
        + "<p style=\"margin:0 0 16px;font-size:14px;font-weight:bold;color:#6c4cf1\">Pulsar Kids</p>"
        + body + "</div></body></html>";
  }

  /** The text twin of the same blocks. */
  public static String text(List<Block> blocks) {
    StringBuilder out = new StringBuilder();
    for (Block block : blocks) {
      switch (block) {
        case Heading h -> out.append("\n").append(h.text()).append("\n");
        case Para p -> out.append(p.text()).append("\n\n");
        case Lines l -> {
          for (String line : l.lines()) out.append("• ").append(line).append("\n");
          out.append("\n");
        }
        case Button b -> out.append(b.label()).append(": ").append(b.url()).append("\n\n");
        case Small s -> out.append(s.text()).append(s.url() == null ? "" : " " + s.url()).append("\n");
      }
    }
    return out.toString().strip() + "\n";
  }
}
