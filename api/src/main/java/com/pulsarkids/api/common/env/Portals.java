package com.pulsarkids.api.common.env;

import java.net.URI;
import java.util.regex.Pattern;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * Where the game's portals are — since 20 November 2026 paths of the site's own domain (`@pulsar/platform`
 * `PORTAL_PATHS`): `https://pulsarkids.com/parents` and `…/play`. A developer's machine has no portals: everything is
 * at the game's dev server's root. The old subdomains `parents.` / `play.` only redirect to the paths.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Portals {
  public static final String PARENTS_PATH = "/parents";
  public static final String PLAY_PATH = "/play";
  private static final String DEFAULT_SITE = "https://pulsarkids.com";
  private static final Pattern LOCAL = Pattern.compile("^(localhost|127\\.|10\\.|192\\.168\\.|172\\.(1[6-9]|2\\d|3[01])\\.)|\\.local$|\\.vercel\\.app$");
  private static final Pattern PORTAL_HOST = Pattern.compile("^(www|play|parents|api)\\.");

  /** The parents' portal as letters and links name it: `PARENTS_URL`, else production's. */
  public static String parents() {
    String own = Env.get(Vars.PARENTS_URL, "").strip().replaceFirst("/+$", "");
    return own.isEmpty() ? DEFAULT_SITE + PARENTS_PATH : own;
  }

  /** The child's portal as letters name it: the parents' with `/play` for `/parents`; on a developer's machine the same root. */
  public static String play() {
    String parents = parents();
    return parents.endsWith(PARENTS_PATH) ? parents.substring(0, parents.length() - PARENTS_PATH.length()) + PLAY_PATH : parents;
  }

  /**
   * The parents' portal of the page a request came from (its `Origin`): `https://pulsarkids.com/parents` for the site's
   * domain or an old subdomain of it, the origin itself on a developer's machine (no portals there).
   */
  public static String parentsOf(String origin) {
    String host;
    try {
      host = URI.create(origin).getHost();
    } catch (IllegalArgumentException err) {
      return parents();
    }
    if (host == null) return parents();
    String clean = origin.replaceFirst("/+$", "");
    if (LOCAL.matcher(host.toLowerCase()).find()) return clean;
    return "https://" + PORTAL_HOST.matcher(host.toLowerCase()).replaceFirst("") + PARENTS_PATH;
  }

  /**
   * The API as a link in a letter names it (a mail client's one-click unsubscribe): `https://api.pulsarkids.com` for the
   * site's domain — the portals' paths have no `/api` —, the parents' portal itself on a developer's machine (its dev
   * server passes `/api` on).
   */
  public static String api() {
    String portal = parents();
    String host;
    try {
      host = URI.create(portal).getHost();
    } catch (IllegalArgumentException err) {
      return DEFAULT_SITE.replace("://", "://api.");
    }
    if (host == null) return DEFAULT_SITE.replace("://", "://api.");
    URI uri = URI.create(portal);
    if (LOCAL.matcher(host.toLowerCase()).find()) return uri.getScheme() + "://" + uri.getAuthority();
    return "https://api." + PORTAL_HOST.matcher(host.toLowerCase()).replaceFirst("");
  }
}
