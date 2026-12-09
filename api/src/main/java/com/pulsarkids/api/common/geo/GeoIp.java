package com.pulsarkids.api.common.geo;

import com.pulsarkids.api.common.env.Env;
import com.pulsarkids.api.common.env.Vars;
import com.maxmind.geoip2.DatabaseReader;
import com.maxmind.geoip2.model.CountryResponse;
import java.io.File;
import java.net.InetAddress;
import java.util.Map;
import java.util.Optional;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * The visitor's country by address — the only source of it: no header a client
 * sends is believed (Vercel's edge used to set `x-vercel-ip-country`; anyone can
 * send that to a plain server, and prices go by the country). The database is a
 * country-level .mmdb file named by `GEOIP_DB` — on the server, DB-IP's free
 * «IP to Country Lite», refreshed monthly. Without the file every lookup answers null.
 */
@Slf4j
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class GeoIp {
  private static volatile DatabaseReader reader;
  private static volatile long loadedModified;
  /** For tests: addresses and their countries, answered instead of the database. */
  private static volatile Map<String, String> fixed;

  /** For tests: answer from these addresses (address → country) instead of the database; null takes them away. */
  public static void fix(Map<String, String> countries) {
    fixed = countries;
  }

  /** ISO 3166-1 alpha-2 of the address, or null when it is unknown, private or there is no database. */
  public static String country(String ip) {
    Map<String, String> answers = fixed;
    if (answers != null) return ip == null ? null : answers.get(ip);
    DatabaseReader db = reader();
    if (db == null || ip == null || ip.isBlank()) return null;
    try {
      // A literal address only: InetAddress never resolves names for one.
      if (!Character.isDigit(ip.charAt(0)) && ip.indexOf(':') < 0) return null;
      Optional<CountryResponse> found = db.tryCountry(InetAddress.getByName(ip));
      return found.map(response -> response.getCountry().getIsoCode()).orElse(null);
    } catch (Exception err) {
      return null;
    }
  }

  /** The open database — reopened when the monthly refresh replaced the file. */
  private static DatabaseReader reader() {
    String path = Env.get(Vars.GEOIP_DB);
    if (path == null || path.isBlank()) return null;
    File file = new File(path);
    if (!file.isFile()) return null;
    long modified = file.lastModified();
    if (reader == null || modified != loadedModified) {
      synchronized (GeoIp.class) {
        if (reader == null || modified != loadedModified) {
          try {
            reader = new DatabaseReader.Builder(file).build();
            loadedModified = modified;
          } catch (Exception err) {
            log.warn("[geoip] {} not read: {}", path, err.getMessage());
            return null;
          }
        }
      }
    }
    return reader;
  }
}
