#!/usr/bin/env node
/**
 * December 7.12.2026–7.01.2027 leads campaign: the Black Friday leads set-up (same countries, audiences, placements,
 * the same Kitchen and Scroll videos without the Black Friday ribbon), but the ad leads to the site's main page,
 * and the video, texts and page follow the language of the viewer's Facebook / Instagram interface
 * (Meta's multi-language ads: asset_feed_spec + locales rules). Success = CompleteRegistration — a demo by email or
 * an ordinary account (docs/specs/features/ad-click-attribution.feature).
 *
 *   node december-leads.mjs           dry run: what would be made
 *   node december-leads.mjs --create  make what is missing, everything PAUSED (state in december-leads.state.json)
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const DIR = dirname(fileURLToPath(import.meta.url))
const ACT = 'act_1091499163581813'
const BF_LEADS = '120253811797060257'
const spec = JSON.parse(readFileSync(join(DIR, 'december-leads.json'), 'utf8'))
const STATE = join(DIR, 'december-leads.state.json')
const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : {}
state.adsets ??= {}
state.ads ??= {}
state.media ??= {}
const save = () => writeFileSync(STATE, `${JSON.stringify(state, null, 2)}\n`)
const create = process.argv.includes('--create')

const meta = (...args) => execFileSync('node', [join(DIR, 'meta-ads.mjs'), ...args], { encoding: 'utf8' })
const metaJson = (...args) => JSON.parse(meta(...args))
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))
let wrote = false
const pace = async () => { if (wrote) await sleep(30000); wrote = true } // Meta's limit on creative/ad writes (code 613)

function uploaded(path) {
  if (!state.media[path]) {
    const out = meta('upload', path)
    state.media[path] = /video_id (\S+)/.exec(out)?.[1] ?? (() => { throw new Error(`upload failed: ${out}`) })()
    save()
  }
  return state.media[path]
}

async function thumbnail(videoId) {
  for (let i = 0; i < 60; i++) {
    const v = metaJson('get', videoId, 'status,thumbnails{uri,is_preferred}')
    if (v.status?.video_status === 'error') throw new Error(`Meta could not process video ${videoId}`)
    const t = v.thumbnails?.data ?? []
    if (v.status?.video_status === 'ready' && t.length) return (t.find((x) => x.is_preferred) ?? t[0]).uri
    await sleep(5000)
  }
  throw new Error(`video ${videoId} is still processing — run again in a few minutes`)
}

const at = (local, tz) => `${local}${tz}`
const utm = (market, key) =>
  `utm_source={{site_source_name}}&utm_medium=paid&utm_campaign=dec2026_${market}_${key}_leads&utm_content={{ad.name}}&utm_term={{placement}}`

// The Black Friday leads ad sets, to copy the audience from.
const bfSets = metaJson('get', `${BF_LEADS}/adsets`, 'name,targeting').data
const bfSet = (from) => bfSets.find((s) => s.id === from || s.name.startsWith(from)) ?? (() => { throw new Error(`no BF ad set ${from}`) })()

function targetingOf(m) {
  const t = structuredClone(bfSet(m.from).targeting)
  delete t.geo_locations.location_types
  delete t.genders // mothers and fathers alike
  t.locales = m.langs.flatMap((l) => spec.copy[l].locales)
  return t
}

async function creativeOf(market, m, key, v) {
  const langs = m.langs
  const videos = []
  for (const l of langs) {
    const id = uploaded(join(spec.videoRoot, v.file.replaceAll('{lang}', l)))
    videos.push({ video_id: id, thumbnail_url: await thumbnail(id), adlabels: [{ name: `v_${l}` }] })
  }
  if (langs.length === 1) {
    // One language: an ordinary video ad — an asset feed without language rules is a dynamic creative, which Meta
    // refuses in an ad set that is not one.
    const c = spec.copy[langs[0]]
    return metaJson('post', `${ACT}/adcreatives`, JSON.stringify({
      name: `${market.toUpperCase()} — Грудень — ${v.title} — ${langs[0]} — Learn More → сайт`,
      object_story_spec: {
        page_id: m.page, instagram_user_id: m.instagram,
        video_data: {
          video_id: videos[0].video_id, image_url: videos[0].thumbnail_url, message: c.message, title: c.headline,
          link_description: c.description, call_to_action: { type: spec.cta, value: { link: c.link } },
        },
      },
      url_tags: utm(market, key),
    }))
  }
  const labelled = (field, wrap) => langs.map((l) => ({ ...wrap(spec.copy[l][field]), adlabels: [{ name: `${field}_${l}` }] }))
  const feed = {
    videos,
    bodies: labelled('message', (text) => ({ text })),
    titles: labelled('headline', (text) => ({ text })),
    descriptions: labelled('description', (text) => ({ text })),
    link_urls: labelled('link', (website_url) => ({ website_url })),
    call_to_action_types: [spec.cta],
    ad_formats: ['SINGLE_VIDEO'],
  }
  if (langs.length > 1) {
    feed.optimization_type = 'LANGUAGE'
    // Language rules carry no priority (Meta refuses one beside `is_default`); the default answers any other language.
    feed.asset_customization_rules = langs.map((l) => ({
      customization_spec: { locales: spec.copy[l].locales },
      video_label: { name: `v_${l}` },
      body_label: { name: `message_${l}` },
      title_label: { name: `headline_${l}` },
      description_label: { name: `description_${l}` },
      link_url_label: { name: `link_${l}` },
      ...(l === m.default ? { is_default: true } : {}),
    }))
  }
  return metaJson('post', `${ACT}/adcreatives`, JSON.stringify({
    name: `${market.toUpperCase()} — Грудень — ${v.title} — ${langs.join('/')} — Learn More → сайт`,
    object_story_spec: { page_id: m.page, instagram_user_id: m.instagram },
    url_tags: utm(market, key),
    asset_feed_spec: feed,
  }))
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

for (const [market, m] of Object.entries(spec.markets)) {
  console.log(`\n${market}: ad set ${state.adsets[market] ?? 'not made'} — €${m.budget / 100}, ${m.langs.join('/')}`)
  if (create && !state.adsets[market]) {
    state.adsets[market] = metaJson('post', `${ACT}/adsets`, JSON.stringify({
      name: m.name, campaign_id: state.campaign, status: 'PAUSED',
      lifetime_budget: m.budget, start_time: at(spec.start, m.tz), end_time: at(spec.end, m.tz),
      // Only the parents' hours, by the viewer's own clock (day parting needs a lifetime budget).
      pacing_type: ['day_parting'], adset_schedule: spec.schedule,
      optimization_goal: 'OFFSITE_CONVERSIONS', billing_event: 'IMPRESSIONS', bid_strategy: 'LOWEST_COST_WITHOUT_CAP',
      destination_type: 'WEBSITE',
      promoted_object: { pixel_id: spec.pixel, custom_event_type: 'COMPLETE_REGISTRATION' },
      attribution_spec: [{ event_type: 'CLICK_THROUGH', window_days: 7 }, { event_type: 'VIEW_THROUGH', window_days: 1 }],
      targeting: targetingOf(m),
    })).id
    save()
    console.log(`  → ad set ${state.adsets[market]}`)
  }
  for (const [key, v] of Object.entries(spec.videos)) {
    if (v.markets && !v.markets.includes(market)) continue
    const id = `${market}:${key}`
    console.log(`  ${id}: ${state.ads[id]?.ad ?? 'no ad yet'}`)
    if (create && !state.ads[id]) {
      await pace()
      const c = await creativeOf(market, m, key, v)
      const ad = metaJson('post', `${ACT}/ads`, JSON.stringify({
        name: `${market.toUpperCase()} — Грудень — ${v.title} — Learn More → сайт`,
        adset_id: state.adsets[market], creative: { creative_id: c.id }, status: 'PAUSED',
      }))
      state.ads[id] = { ad: ad.id, creative: c.id }
      save()
      console.log(`    → ad ${ad.id}, creative ${c.id}`)
    }
  }
}
if (!create) console.log('\nDry run — nothing sent. --create makes what is missing, PAUSED.')
