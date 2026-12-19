#!/usr/bin/env node
/**
 * December image campaign (Poland + Ukraine): the winter static ads (static-ads/winter-2026-12, v1…v9) set up the
 * same way as the December video leads campaign — same audiences, hours, pixel goal, texts, link to the site's main
 * page, language by the viewer's Facebook / Instagram interface — but in a campaign of its own, so the video ad sets
 * keep their learning (a new ad in a running ad set restarts it).
 * Each ad: one variant, every language of the market, 9:16 picture in Stories/Reels and 4:5 everywhere else.
 *
 *   node december-images.mjs           dry run: what would be made
 *   node december-images.mjs --create  make what is missing, everything PAUSED (state in december-images.state.json)
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const DIR = dirname(fileURLToPath(import.meta.url))
const ACT = 'act_1091499163581813'
const spec = JSON.parse(readFileSync(join(DIR, 'december-images.json'), 'utf8'))
const base = JSON.parse(readFileSync(join(DIR, spec.copyFrom), 'utf8'))
const STATE = join(DIR, 'december-images.state.json')
const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : {}
state.adsets ??= {}
state.ads ??= {}
state.media ??= {}
const save = () => writeFileSync(STATE, `${JSON.stringify(state, null, 2)}\n`)
const create = process.argv.includes('--create')
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7) // e.g. --only=pl:v1 for a first try

const meta = (...args) => execFileSync('node', [join(DIR, 'meta-ads.mjs'), ...args], { encoding: 'utf8' })
const metaJson = (...args) => JSON.parse(meta(...args))
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))
let wrote = false
const pace = async () => { if (wrote) await sleep(30000); wrote = true } // Meta's limit on creative/ad writes (code 613)

function uploaded(path) {
  if (!state.media[path]) {
    if (!existsSync(path)) throw new Error(`no picture ${path}`)
    const out = meta('upload', path)
    state.media[path] = /image_hash (\S+)/.exec(out)?.[1] ?? (() => { throw new Error(`upload failed: ${out}`) })()
    save()
  }
  return state.media[path]
}

const picture = (lang, v, f) => join(spec.imageRoot, lang === 'uk' ? 'uk' : lang, `${v}-${f}.png`)
const utm = (market, v) =>
  `utm_source={{site_source_name}}&utm_medium=paid&utm_campaign=dec2026_${market}_img_${v}_leads&utm_content={{ad.name}}&utm_term={{placement}}`

// Stories and Reels get the 9:16 picture; feeds and the rest get 4:5.
const TALL = [
  { publisher_platforms: ['facebook'], facebook_positions: ['story', 'facebook_reels'] },
  { publisher_platforms: ['instagram'], instagram_positions: ['story', 'reels'] },
]

function creativeBody(market, m, v) {
  const langs = m.langs.filter((l) => !(l === 'en' && spec.noEnglish.includes(v)))
  const images = langs.flatMap((l) => [
    { hash: uploaded(picture(l, v, '9x16')), adlabels: [{ name: `tall_${l}` }] },
    { hash: uploaded(picture(l, v, '4x5')), adlabels: [{ name: `feed_${l}` }] },
  ])
  const labelled = (field, wrap) => langs.map((l) => ({ ...wrap(base.copy[l][field]), adlabels: [{ name: `${field}_${l}` }] }))
  const texts = (l) => ({
    body_label: { name: `message_${l}` }, title_label: { name: `headline_${l}` },
    description_label: { name: `description_${l}` }, link_url_label: { name: `link_${l}` },
  })
  let priority = 0
  const rules = langs.flatMap((l) => [
    ...TALL.map((p) => ({ customization_spec: { locales: base.copy[l].locales, ...p }, image_label: { name: `tall_${l}` }, ...texts(l), priority: ++priority })),
    { customization_spec: { locales: base.copy[l].locales }, image_label: { name: `feed_${l}` }, ...texts(l), priority: ++priority },
  ])
  // Any other interface language: the market's own language.
  const d = m.default
  rules.push(
    ...TALL.map((p) => ({ customization_spec: p, image_label: { name: `tall_${d}` }, ...texts(d), priority: ++priority })),
    { customization_spec: {}, image_label: { name: `feed_${d}` }, ...texts(d), priority: ++priority },
  )
  return {
    name: `${market.toUpperCase()} — Грудень картинки — ${v} ${spec.variants[v]} — ${langs.join('/')} — 9x16+4x5 — Learn More → сайт`,
    object_story_spec: { page_id: m.page, instagram_user_id: m.instagram },
    url_tags: utm(market, v),
    asset_feed_spec: {
      images,
      bodies: labelled('message', (text) => ({ text })),
      titles: labelled('headline', (text) => ({ text })),
      descriptions: labelled('description', (text) => ({ text })),
      link_urls: labelled('link', (website_url) => ({ website_url })),
      call_to_action_types: [base.cta],
      ad_formats: ['SINGLE_IMAGE'],
      optimization_type: 'PLACEMENT',
      asset_customization_rules: rules,
    },
  }
}

// Leftovers of a first try (a paused test ad set): removed before anything else is made.
for (const id of state.cleanup ?? []) {
  if (!create) { console.log(`to remove: ${id}`); continue }
  meta('post', id, JSON.stringify({ status: 'DELETED' }))
  state.cleanup = state.cleanup.filter((x) => x !== id)
  save()
  wrote = true
  console.log(`removed ${id}`)
}
console.log(`Campaign: ${state.campaign ?? 'not made'} — ${spec.campaignName}`)
if (create && !state.campaign) {
  state.campaign = metaJson('post', `${ACT}/campaigns`, JSON.stringify({
    name: spec.campaignName, objective: 'OUTCOME_LEADS', status: 'PAUSED', special_ad_categories: [],
    is_adset_budget_sharing_enabled: false,
  })).id
  save()
  console.log(`  → campaign ${state.campaign}`)
}

for (const [market, own] of Object.entries(spec.markets)) {
  const m = { ...base.markets[market], ...own }
  console.log(`\n${market}: ad set ${state.adsets[market] ?? 'not made'} — €${m.budget / 100}, ${m.langs.join('/')}`)
  if (create && !state.adsets[market]) {
    // The running video ad set, read only: its audience, hours, goal and attribution, word for word.
    const src = metaJson('get', m.from, 'name,targeting,adset_schedule,promoted_object,attribution_spec,optimization_goal,billing_event,bid_strategy,destination_type')
    delete src.targeting.geo_locations.location_types // read-only echoes Meta refuses on write
    delete src.targeting.targeting_relaxation_types
    delete src.promoted_object.smart_pse_enabled
    state.adsets[market] = metaJson('post', `${ACT}/adsets`, JSON.stringify({
      name: `${src.name.replace(/ → ролик і сайт/, ' → картинка і сайт')} — КАРТИНКИ`,
      campaign_id: state.campaign, status: 'PAUSED',
      lifetime_budget: m.budget, start_time: `${spec.start}${m.tz}`, end_time: `${spec.end}${m.tz}`,
      pacing_type: ['day_parting'], adset_schedule: src.adset_schedule,
      optimization_goal: src.optimization_goal, billing_event: src.billing_event, bid_strategy: src.bid_strategy,
      destination_type: src.destination_type, promoted_object: src.promoted_object, attribution_spec: src.attribution_spec,
      targeting: src.targeting,
    })).id
    save()
    console.log(`  → ad set ${state.adsets[market]}`)
  }
  for (const v of Object.keys(spec.variants)) {
    const id = `${market}:${v}`
    if (only && only !== id) continue
    console.log(`  ${id}: ${state.ads[id]?.ad ?? 'no ad yet'}`)
    if (create && !state.ads[id]) {
      await pace()
      const c = metaJson('post', `${ACT}/adcreatives`, JSON.stringify(creativeBody(market, m, v)))
      const ad = metaJson('post', `${ACT}/ads`, JSON.stringify({
        name: `${market.toUpperCase()} — Грудень картинки — ${v} ${spec.variants[v]} — Learn More → сайт`,
        adset_id: state.adsets[market], creative: { creative_id: c.id }, status: 'PAUSED',
      }))
      state.ads[id] = { ad: ad.id, creative: c.id }
      save()
      console.log(`    → ad ${ad.id}, creative ${c.id}`)
    }
  }
}
if (!create) console.log('\nDry run — nothing sent. --create makes what is missing, PAUSED.')
