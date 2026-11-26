#!/usr/bin/env node
/**
 * Black Friday 27–29.11.2026: three ads (one per video) in each country's ad set of campaign
 * 120253800976370257. Everything is described in black-friday-ads.json; this only carries it out.
 *
 *   node black-friday-ads.mjs                    dry run: the state of each of the 9 ads (nothing sent)
 *   node black-friday-ads.mjs --placeholders     create every ad not made yet with its video's still picture, PAUSED
 *   node black-friday-ads.mjs --videos           upload the videos that exist and put each into its ad (same ad id)
 *   …  --only=us:scroll,pl:zoo                   only these
 *
 * The owner wanted the ads first and the videos last (26.11): a placeholder ad is an image ad of a frame of its
 * video; `--videos` makes the video creative and swaps it into the same ad. What was made is kept in
 * black-friday-ads.state.json, so a run never makes anything twice. Every Meta call goes through meta-ads.mjs.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const DIR = dirname(fileURLToPath(import.meta.url))
const ACT = 'act_1091499163581813'
const spec = JSON.parse(readFileSync(join(DIR, 'black-friday-ads.json'), 'utf8'))
const STATE = join(DIR, 'black-friday-ads.state.json')
const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : {}
state.ads ??= {}
state.media ??= {}
const save = () => writeFileSync(STATE, `${JSON.stringify(state, null, 2)}\n`)

const mode = process.argv.includes('--placeholders') ? 'placeholders' : process.argv.includes('--videos') ? 'videos' : 'dry'
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',')

const meta = (...args) => execFileSync('node', [join(DIR, 'meta-ads.mjs'), ...args], { encoding: 'utf8' })
const metaJson = (...args) => JSON.parse(meta(...args))
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))

// The creative keeps Meta's automatic changes off, as the US «Zoo trip» ad that worked.
const OFF = { enroll_status: 'OPT_OUT' }
const noAutoChanges = {
  creative_features_spec: {
    advantage_plus_creative: OFF, image_touchups: OFF, inline_comment: OFF, text_optimizations: OFF,
    video_auto_crop: OFF, video_filtering: OFF, video_uncrop: OFF, product_browsing: OFF, site_extensions: OFF,
  },
}

// A local file uploaded once: a video → its id, a picture → its hash.
function uploaded(path) {
  if (!state.media[path]) {
    const out = meta('upload', path)
    state.media[path] = /(?:video_id|image_hash) (\S+)/.exec(out)?.[1] ?? (() => { throw new Error(`upload failed: ${out}`) })()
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

const utm = (market, key) =>
  `utm_source={{site_source_name}}&utm_medium=paid&utm_campaign=bf2026_${market}_${key}&utm_content={{ad.name}}&utm_term={{placement}}`

function creative(p, story, label) {
  const { market, key, m, name } = p
  return metaJson('post', `${ACT}/adcreatives`, JSON.stringify({
    name: `${name} — ${label}`,
    object_story_spec: { page_id: m.page, instagram_user_id: m.instagram, ...story },
    url_tags: utm(market, key),
    degrees_of_freedom_spec: noAutoChanges,
  }))
}

const imageStory = (m, hash) => ({
  link_data: {
    link: m.link, message: m.message, name: m.headline, description: m.description, image_hash: hash,
    call_to_action: { type: spec.cta, value: { link: m.link } },
  },
})

const videoStory = async (m, videoId) => ({
  video_data: {
    video_id: videoId, image_url: await thumbnail(videoId), message: m.message, title: m.headline,
    link_description: m.description, call_to_action: { type: spec.cta, value: { link: m.link } },
  },
})

const plan = []
for (const [market, m] of Object.entries(spec.markets)) {
  for (const [key, v] of Object.entries(spec.videos)) {
    const id = `${market}:${key}`
    if (only && !only.includes(id)) continue
    const file = join(spec.videoRoot, v.file.replaceAll('{lang}', m.lang))
    const inMeta = v.inMeta?.[m.lang]
    plan.push({
      id, market, key, m, v, file, inMeta,
      placeholder: join(spec.videoRoot, v.placeholder),
      videoReady: Boolean(inMeta) || existsSync(file),
      name: `${market.toUpperCase()} — Black Friday — ${v.title} ${m.lang.toUpperCase()} — Learn More`,
    })
  }
}

let wrote = false
const pace = async () => { if (wrote) await sleep(30000); wrote = true } // Meta's limit on creative/ad writes (code 613)

for (const p of plan) {
  const made = state.ads[p.id]
  const now = !made ? 'no ad yet' : made.video ? `ad ${made.ad} — video ${made.video}` : `ad ${made.ad} — placeholder picture`
  console.log(`\n${p.id.padEnd(12)} ${now}; video ${p.videoReady ? (p.inMeta ? `in Meta ${p.inMeta}` : 'file ready') : 'not ready'}\n  ${p.name}`)

  if (mode === 'placeholders' && !made) {
    await pace()
    const c = creative(p, imageStory(p.m, uploaded(p.placeholder)), 'placeholder')
    const ad = metaJson('post', `${ACT}/ads`, JSON.stringify({ name: p.name, adset_id: p.m.adset, creative: { creative_id: c.id }, status: 'PAUSED' }))
    state.ads[p.id] = { ad: ad.id, placeholderCreative: c.id }
    save()
    console.log(`  → ad ${ad.id} (PAUSED), placeholder creative ${c.id}`)
  }

  if (mode === 'videos' && p.videoReady && !made?.video) {
    await pace()
    const videoId = p.inMeta ?? uploaded(p.file)
    const c = creative(p, await videoStory(p.m, videoId), 'video')
    if (made) {
      metaJson('post', made.ad, JSON.stringify({ creative: { creative_id: c.id } }))
      Object.assign(made, { video: videoId, creative: c.id })
    } else {
      const ad = metaJson('post', `${ACT}/ads`, JSON.stringify({ name: p.name, adset_id: p.m.adset, creative: { creative_id: c.id }, status: 'PAUSED' }))
      state.ads[p.id] = { ad: ad.id, video: videoId, creative: c.id }
    }
    save()
    console.log(`  → video ${videoId} in ad ${state.ads[p.id].ad}, creative ${c.id}`)
  }
}
if (mode === 'dry') console.log('\nDry run — nothing sent. --placeholders creates the ads with pictures; --videos puts the ready videos in.')
