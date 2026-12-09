package com.pulsarkids.api.core.marketing;
import com.pulsarkids.api.model.marketing.MarketingFields;
import com.pulsarkids.api.common.json.Json;
import com.fasterxml.jackson.databind.JsonNode;
import com.pulsarkids.api.model.ApiError;
import com.pulsarkids.api.model.billing.BillingPeriod;
import com.pulsarkids.api.model.Fields;
import com.pulsarkids.api.model.billing.OfferChoice;
import com.pulsarkids.api.model.marketing.ShowcaseAudience;
import com.pulsarkids.api.model.marketing.SiteTheme;
import com.pulsarkids.api.model.Wire;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
/**
 * The showcase — how the site and the paywall are dressed and what each period of Family offers — and the campaigns
 * that switch it by time (`/admin/showcase`, `docs/architecture/showcase-themes-and-offers.md`). Pure: no database, no
 * Stripe, no clock — `ShowcaseService` keeps it in `wk_settings` and asks it what holds at a moment.
 *
 * Only the owner's choices are kept here. Prices, coupons and their per cents are Stripe's: the coupon of an offer is
 * named in the metadata of the Family product (`intro_coupon_<period>`, `promo_coupon_<period>`, `Catalog`).
 *
 *   { base: Storefronts, campaigns: [ { id, name, startsAt, endsAt, ...Storefronts } ] }
 *   Storefronts = { site: Storefront, newcomers: Storefront, members: Storefront }
 *   Storefront = { theme: classic | black_friday, ticker: boolean, discountPercent: 1..99 | null,
 *                  month: off | plain | standard | promo, year: off | plain | standard | promo }
 *
 * Three storefronts each time, one per audience (`ShowcaseAudience`): the site, an account with no plan or on Basic,
 * an account with a paid plan. The owner decides what each sees; nothing here knows of a season. The older shape (one
 * storefront) is read as the site's and the newcomers', the members' then everyday with no discount.
 *
 * A campaign holds in [startsAt, endsAt); two never overlap, so at any moment there is one campaign or none, and with
 * none the base holds. Basic is not a choice: it is always offered.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class Showcase {
  public static final int MIN_DISCOUNT = 1;
  public static final int MAX_DISCOUNT = 99;
  public static final int MAX_NAME = 80;
  public static final int MAX_CAMPAIGNS = 100;
  private static final int ID_LETTERS = 10;
  private static final String ID_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
  private static final SecureRandom RANDOM = new SecureRandom();
  /** What the showcase looks like and offers. `discount` — the ticker's own per cent, null: the largest on offer. */
  public record Storefront(SiteTheme theme, boolean ticker, Integer discount, OfferChoice month, OfferChoice year) {
    public OfferChoice of(BillingPeriod period) {
      return period == BillingPeriod.YEAR ? year : month;
    }
    public Map<String, Object> view() {
      return Json.map(MarketingFields.THEME, theme.wire(), Fields.TICKER, ticker, Fields.DISCOUNT_PERCENT, discount, Fields.MONTH, month.wire(), Fields.YEAR, year.wire());
    }
  }
  /** Everyday: Classic, no ticker, both periods with their everyday start discount. */
  public static final Storefront CLASSIC = new Storefront(SiteTheme.CLASSIC, false, null, OfferChoice.STANDARD, OfferChoice.STANDARD);
  /** Everyday for an account with a paid plan: Classic, no ticker, both periods at their full price. */
  public static final Storefront MEMBERS_CLASSIC = new Storefront(SiteTheme.CLASSIC, false, null, OfferChoice.PLAIN, OfferChoice.PLAIN);

  /** The three storefronts of one moment, one per audience. */
  public record Storefronts(Storefront site, Storefront newcomers, Storefront members) {
    public Storefront of(ShowcaseAudience audience) {
      return switch (audience) {
        case SITE -> site;
        case NEWCOMERS -> newcomers;
        case MEMBERS -> members;
      };
    }
    public Map<String, Object> view() {
      return Json.map(Fields.SITE, site.view(), MarketingFields.NEWCOMERS, newcomers.view(), MarketingFields.MEMBERS, members.view());
    }
  }
  public static final Storefronts EVERYDAY = new Storefronts(CLASSIC, CLASSIC, MEMBERS_CLASSIC);
  /** A campaign: the storefront that holds from `startsAt` until `endsAt`. */
  public record Campaign(String id, String name, Instant startsAt, Instant endsAt, Storefronts storefronts) {
    public boolean holdsAt(Instant now) {
      return !now.isBefore(startsAt) && now.isBefore(endsAt);
    }
    public Map<String, Object> view() {
      Map<String, Object> out = Json.map(Fields.ID, id, Fields.NAME, name, MarketingFields.STARTS_AT, Json.iso(startsAt), MarketingFields.ENDS_AT, Json.iso(endsAt));
      out.putAll(storefronts.view());
      return out;
    }
  }
  /** The base storefront and the campaigns, in the order they start. */
  public record Config(Storefronts base, List<Campaign> campaigns) {
    public Map<String, Object> view() {
      return Json.map(MarketingFields.BASE, base.view(), MarketingFields.CAMPAIGNS, campaigns.stream().map(Campaign::view).toList());
    }
  }
  public static final Config EMPTY = new Config(EVERYDAY, List.of());
  /** What holds at a moment: the campaign running then (or null) and its storefronts, else the base's. */
  public record Active(Storefronts storefronts, Campaign campaign) {
    public Storefront of(ShowcaseAudience audience) {
      return storefronts.of(audience);
    }
  }
  /** Why what was sent cannot be kept: the refusal, and — for an overlap — the name of the other campaign. */
  @Getter
  public static final class Invalid extends RuntimeException {
    private final transient ApiError error;
    private final String conflict;
    Invalid(ApiError error, String conflict) {
      super(error.getCode());
      this.error = error;
      this.conflict = conflict;
    }
  }
  public static Active activeAt(Config config, Instant now) {
    for (Campaign campaign : config.campaigns()) if (campaign.holdsAt(now)) return new Active(campaign.storefronts(), campaign);
    return new Active(config.base(), null);
  }
  // ---------------------------------------------------------------------------
  // Reading what was kept — leniently: what cannot be read is left as everyday
  // ---------------------------------------------------------------------------
  /** The config as `wk_settings` keeps it; null or unreadable parts fall back to everyday. Never throws. */
  public static Config stored(JsonNode node) {
    if (node == null || !node.isObject()) return EMPTY;
    Storefronts base;
    try {
      base = storefronts(node.get(MarketingFields.BASE), EVERYDAY);
    } catch (Invalid err) {
      base = EVERYDAY;
    }
    List<Campaign> campaigns = new ArrayList<>();
    JsonNode list = node.get(MarketingFields.CAMPAIGNS);
    if (list != null && list.isArray()) {
      for (JsonNode item : list) {
        try {
          campaigns.add(campaign(item));
        } catch (Invalid err) {
          /* a campaign that cannot be read is left out */
        }
      }
    }
    campaigns.sort(Comparator.comparing(Campaign::startsAt));
    return new Config(base, List.copyOf(campaigns));
  }
  // ---------------------------------------------------------------------------
  // Reading what the owner sent — strictly: anything wrong is refused
  // ---------------------------------------------------------------------------
  /**
   * The config the owner sent: `base` and `campaigns` each replace what is kept when present. A campaign without an id
   * is new and gets one. Throws `Invalid` for anything that cannot be kept.
   */
  public static Config edited(Config kept, JsonNode body) {
    if (body == null || !body.isObject()) throw new Invalid(ApiError.INVALID_SHOWCASE, null);
    Storefronts base = Json.present(body.get(MarketingFields.BASE)) ? storefronts(body.get(MarketingFields.BASE), EVERYDAY) : kept.base();
    List<Campaign> campaigns = kept.campaigns();
    JsonNode list = body.get(MarketingFields.CAMPAIGNS);
    if (Json.present(list)) {
      if (!list.isArray() || list.size() > MAX_CAMPAIGNS) throw new Invalid(ApiError.INVALID_SHOWCASE, null);
      List<Campaign> sent = new ArrayList<>();
      for (JsonNode item : list) sent.add(campaign(item));
      campaigns = sent;
    }
    return checked(new Config(base, campaigns));
  }
  /** The config with one campaign ended at `now` (a campaign that has not begun yet is taken away). */
  public static Config ended(Config kept, String id, Instant now) {
    List<Campaign> out = new ArrayList<>();
    boolean found = false;
    for (Campaign campaign : kept.campaigns()) {
      if (!campaign.id().equals(id)) {
        out.add(campaign);
        continue;
      }
      found = true;
      if (campaign.startsAt().isBefore(now)) out.add(new Campaign(campaign.id(), campaign.name(), campaign.startsAt(), now.isBefore(campaign.endsAt()) ? now : campaign.endsAt(), campaign.storefronts()));
    }
    if (!found) throw new Invalid(ApiError.CAMPAIGN_NOT_FOUND, null);
    return new Config(kept.base(), List.copyOf(out));
  }
  /** The campaigns in the order they start, with no two at once. */
  static Config checked(Config config) {
    List<Campaign> sorted = new ArrayList<>(config.campaigns());
    sorted.sort(Comparator.comparing(Campaign::startsAt));
    for (int i = 1; i < sorted.size(); i++) {
      Campaign before = sorted.get(i - 1);
      Campaign after = sorted.get(i);
      if (after.startsAt().isBefore(before.endsAt())) throw new Invalid(ApiError.CAMPAIGN_OVERLAP, before.name());
    }
    return new Config(config.base(), List.copyOf(sorted));
  }
  /**
   * The three storefronts of a base or a campaign. A node with none of `site` / `newcomers` / `members` is the older
   * shape: its own fields are the site's and the newcomers' storefront, the members' stays as `defaults` has it.
   */
  static Storefronts storefronts(JsonNode node, Storefronts defaults) {
    if (node == null || !node.isObject()) throw new Invalid(ApiError.INVALID_SHOWCASE, null);
    boolean split = node.has(Fields.SITE) || node.has(MarketingFields.NEWCOMERS) || node.has(MarketingFields.MEMBERS);
    if (!split) {
      Storefront one = storefront(node, defaults.newcomers());
      return new Storefronts(one, one, defaults.members());
    }
    return new Storefronts(part(node.get(Fields.SITE), defaults.site()), part(node.get(MarketingFields.NEWCOMERS), defaults.newcomers()), part(node.get(MarketingFields.MEMBERS), defaults.members()));
  }

  private static Storefront part(JsonNode node, Storefront defaults) {
    return Json.present(node) ? storefront(node, defaults) : defaults;
  }

  static Storefront storefront(JsonNode node, Storefront defaults) {
    if (node == null || !node.isObject()) throw new Invalid(ApiError.INVALID_SHOWCASE, null);
    JsonNode basic = node.get(MarketingFields.BASIC);
    if (basic != null && basic.isBoolean() && !basic.booleanValue()) throw new Invalid(ApiError.BASIC_REQUIRED, null);
    SiteTheme theme = choice(SiteTheme.class, node.get(MarketingFields.THEME), defaults.theme());
    OfferChoice month = choice(OfferChoice.class, node.get(Fields.MONTH), defaults.month());
    OfferChoice year = choice(OfferChoice.class, node.get(Fields.YEAR), defaults.year());
    JsonNode ticker = node.get(Fields.TICKER);
    if (Json.present(ticker) && !ticker.isBoolean()) throw new Invalid(ApiError.INVALID_SHOWCASE, null);
    // Black Friday brings its ticker unless it is said otherwise.
    boolean on = Json.present(ticker) ? ticker.booleanValue() : theme == SiteTheme.BLACK_FRIDAY;
    return new Storefront(theme, on, discount(node.get(Fields.DISCOUNT_PERCENT)), month, year);
  }
  static Integer discount(JsonNode node) {
    if (!Json.present(node)) return null;
    if (!Json.isInt(node)) throw new Invalid(ApiError.INVALID_DISCOUNT_PERCENT, null);
    long value = Json.intOf(node);
    if (value < MIN_DISCOUNT || value > MAX_DISCOUNT) throw new Invalid(ApiError.INVALID_DISCOUNT_PERCENT, null);
    return (int) value;
  }
  static Campaign campaign(JsonNode node) {
    if (node == null || !node.isObject()) throw new Invalid(ApiError.INVALID_CAMPAIGN, null);
    String name = Json.text(node.get(Fields.NAME));
    if (name == null || name.isBlank() || name.strip().length() > MAX_NAME) throw new Invalid(ApiError.INVALID_CAMPAIGN, null);
    Instant start = instant(node.get(MarketingFields.STARTS_AT));
    Instant end = instant(node.get(MarketingFields.ENDS_AT));
    if (start == null || end == null || !end.isAfter(start)) throw new Invalid(ApiError.INVALID_CAMPAIGN, null);
    String id = Json.text(node.get(Fields.ID));
    if (id == null || id.isBlank() || id.length() > ID_LETTERS * 2) id = newId();
    // What a campaign does not say is everyday: the owner sets each audience's look and offers.
    return new Campaign(id, name.strip(), start, end, storefronts(node, EVERYDAY));
  }
  private static <E extends Enum<E> & Wire> E choice(Class<E> type, JsonNode node, E fallback) {
    if (!Json.present(node)) return fallback;
    E found = Wire.of(type, node);
    if (found == null) throw new Invalid(ApiError.INVALID_SHOWCASE, null);
    return found;
  }
  private static Instant instant(JsonNode node) {
    String text = Json.text(node);
    if (text == null) return null;
    try {
      return Instant.parse(text);
    } catch (DateTimeParseException err) {
      return null;
    }
  }
  private static String newId() {
    StringBuilder out = new StringBuilder(ID_LETTERS);
    for (int i = 0; i < ID_LETTERS; i++) out.append(ID_ALPHABET.charAt(RANDOM.nextInt(ID_ALPHABET.length())));
    return out.toString();
  }
}
