#!/usr/bin/env node
// Meta (Facebook / Instagram) ads for Pulsar Kids, described in campaigns.json.
// Everything is created PAUSED — only `launch` starts spending money.

import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const DIR = dirname(fileURLToPath(import.meta.url))
const ENV_FILE = resolve(DIR, '.env')
const STATE_FILE = resolve(DIR, 'state.json')
if (existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE)

const TOKEN = process.env.META_ACCESS_TOKEN
const PAGE = process.env.META_PAGE_ID
const ACCOUNT = `act_${(process.env.META_AD_ACCOUNT_ID ?? '').replace(/^act_/, '')}`
const API = `https://graph.facebook.com/${process.env.META_API_VERSION ?? 'v26.0'}`
// Meta takes video files on a host of its own.
const VIDEO_API = API.replace('//graph.', '//graph-video.')
const DAY_MS = 24 * 60 * 60 * 1000

const USAGE = `Usage: node meta-ads.mjs <command>

  check                 token, ad account and page are reachable
  search <words>        targeting criteria (interests, parents of …) to paste into campaigns.json
  locales <words>       language ids for "locales"
  plan [campaign]       print what "create" would send, without calling Meta
  create [campaign]     create campaigns from campaigns.json, all PAUSED
  launch <campaign>     switch a created campaign on — money is spent from here;
                        a campaign with "days" gets its end date counted from this moment
  pause <campaign>      switch it off
  stats                 status and results of every created campaign
  upload <file>         upload one local video (.mp4/.mov) or picture to the ad account; prints its id / hash
  get <path> [fields]   read any Graph node or edge (\`act_<id>/campaigns\`, \`<adId>\`, \`search?type=adgeolocation&q=Texas\`)
  post <path> <json>    create or update (\`act_<id>/adsets\`, \`<adsetId>\`); <json> is the params, or @file.json
                        money is in minor units of the account currency (EUR cents): 1700 = €17
  page <GET|POST|DELETE> <path> [fields | json]   any call as the Facebook Page (its own token): profile fields, posts, scheduled posts
  page-post [--at=<ISO time>] <text.md> <picture>…   publish a post with pictures on the Facebook Page (needs pages_manage_posts);
                        --at schedules it instead (10 minutes to 30 days ahead; Meta publishes it then);
                        the text is everything under the «## Текст» heading of the file, or the whole file`

let dryRun = false

function requireEnv() {
  const missing = ['META_ACCESS_TOKEN', 'META_AD_ACCOUNT_ID', 'META_PAGE_ID'].filter((k) => !process.env[k])
  if (missing.length) throw new Error(`Missing in ${ENV_FILE}: ${missing.join(', ')} (see .env.example)`)
}

async function api(method, path, params = {}) {
  const body = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) body.set(key, typeof value === 'object' ? JSON.stringify(value) : String(value))
  }
  if (dryRun && method !== 'GET') {
    console.log(`\n${method} ${path}\n${JSON.stringify(params, null, 2)}`)
    return { id: `<${path.split('/').pop()}>` }
  }
  const url = `${API}/${path}`
  const headers = { Authorization: `Bearer ${TOKEN}` }
  const res = method === 'GET' ? await fetch(`${url}?${body}`, { headers }) : await fetch(url, { method, headers, body })
  return unwrap(path, await res.json())
}

function unwrap(path, json) {
  if (!json.error) return json
  const { message, error_user_title, error_user_msg } = json.error
  throw new Error(`${path}: ${[error_user_title, error_user_msg ?? message].filter(Boolean).join(' — ')}`)
}

async function uploadImage(file) {
  if (dryRun) return `<hash of ${basename(file)}>`
  const form = new FormData()
  form.set('filename', new Blob([readFileSync(file)]), basename(file))
  const res = await fetch(`${API}/${ACCOUNT}/adimages`, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}` }, body: form })
  const { images } = unwrap('adimages', await res.json())
  return Object.values(images)[0].hash
}

async function uploadVideo(file) {
  if (dryRun) return `<video ${basename(file)}>`
  const form = new FormData()
  form.set('name', basename(file))
  form.set('source', new Blob([readFileSync(file)], { type: 'video/mp4' }), basename(file))
  const res = await fetch(`${VIDEO_API}/${ACCOUNT}/advideos`, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}` }, body: form })
  return unwrap('advideos', await res.json()).id
}

// A video ad needs a still picture; Meta makes some itself once it has processed the upload.
async function thumbnailOf(videoId) {
  if (dryRun) return `<thumbnail of ${videoId}>`
  for (let attempt = 0; attempt < 60; attempt++) {
    const { status, thumbnails } = await api('GET', videoId, { fields: 'status,thumbnails{uri,is_preferred}' })
    if (status?.video_status === 'error') throw new Error(`Meta could not process video ${videoId}`)
    const made = thumbnails?.data ?? []
    if (status?.video_status === 'ready' && made.length) return (made.find((t) => t.is_preferred) ?? made[0]).uri
    await new Promise((done) => setTimeout(done, 5000))
  }
  throw new Error(`Video ${videoId} is still being processed — run "create" again in a few minutes`)
}

const readJson = (file, fallback) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : fallback)
const state = readJson(STATE_FILE, {})
const saveState = () => dryRun || writeFileSync(STATE_FILE, `${JSON.stringify(state, null, 2)}\n`)

// Runs `make` only when `bag[key]` is empty, so a `create` that failed halfway can simply be run again.
async function once(bag, key, make) {
  if (!bag[key]) {
    bag[key] = await make()
    saveState()
  }
  return bag[key]
}

function campaigns(only) {
  const config = readJson(resolve(DIR, 'campaigns.json'))
  const list = config.campaigns.map((c) => ({ ...config.defaults, ...c }))
  // A campaign marked "skip" (built by hand in Ads Manager) is made only when asked for by name.
  if (!only) return list.filter((c) => !c.skip)
  const found = list.filter((c) => c.name === only)
  if (!found.length) throw new Error(`No campaign "${only}" in campaigns.json`)
  return found
}

// What campaigns.json names in words — a language, a region, a detailed-targeting criterion — is looked up
// in Meta by its exact English name, so a wrong id is never sent: a name Meta does not know stops "create".
const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()

function pick(found, name, what) {
  const hit = found.find((item) => sameName(item.name, name))
  if (hit) return hit
  throw new Error(`No ${what} named "${name}" in Meta. Found: ${found.map((item) => `"${item.name}"`).join(', ') || 'nothing'}`)
}

async function localeKey(locale) {
  if (typeof locale === 'number') return locale
  if (dryRun) return `<language ${locale}>`
  const { data } = await api('GET', 'search', { type: 'adlocale', q: locale.replace(/\s*\(.*$/, ''), limit: 50 })
  return pick(data, locale, 'language').key
}

async function criterion(entry) {
  if (typeof entry !== 'string') return entry
  if (dryRun) return { id: `<${entry}>`, name: entry, type: 'family_statuses' }
  const { data } = await api('GET', `${ACCOUNT}/targetingsearch`, { q: entry, limit: 50, locale: 'en_US' })
  const { id, name, type } = pick(data, entry, 'targeting criterion')
  return { id, name, type }
}

async function regionKey({ country, name }) {
  if (dryRun) return `<region ${name}, ${country}>`
  const { data } = await api('GET', 'search', { type: 'adgeolocation', location_types: ['region'], q: name, country_code: country, limit: 50 })
  return pick(data.filter((region) => region.country_code === country), name, `region of ${country}`).key
}

// Criteria of one audience are alternatives: a person matching any of them is in.
async function targeting(audience) {
  const byType = {}
  for (const entry of audience.criteria ?? []) {
    const { id, name, type } = await criterion(entry)
    ;(byType[type] ??= []).push({ id, name })
  }
  const locales = []
  for (const locale of audience.locales ?? []) locales.push(await localeKey(locale))
  const excluded = []
  for (const region of audience.excludedRegions ?? []) excluded.push({ key: await regionKey(region) })
  return {
    geo_locations: {
      countries: audience.countries?.length ? audience.countries : undefined,
      // A point with a radius needs no id from Meta: a city together with its suburbs.
      custom_locations: audience.places?.map(({ name, lat, lon, radiusMiles }) => ({
        name,
        latitude: lat,
        longitude: lon,
        radius: radiusMiles,
        distance_unit: 'mile',
      })),
    },
    excluded_geo_locations: excluded.length ? { regions: excluded } : undefined,
    age_min: audience.ageMin,
    age_max: audience.ageMax,
    genders: audience.genders?.length ? audience.genders : undefined,
    locales: locales.length ? locales : undefined,
    flexible_spec: Object.keys(byType).length ? [byType] : undefined,
    publisher_platforms: audience.platforms?.length ? audience.platforms : undefined,
    // 0 keeps Meta inside the criteria above instead of widening the audience on its own.
    targeting_automation: { advantage_audience: 0 },
  }
}

// Hours of the day are the viewer's own; Meta takes them in minutes from midnight, on the hour.
const schedule = (c) =>
  c.schedule?.map(({ days, from, to }) => ({ days, start_minute: from * 60, end_minute: to * 60, timezone_type: 'USER' }))

const endTime = (c) => new Date(Date.now() + c.days * DAY_MS).toISOString()

const urlTags = (c, ad) =>
  `utm_source={{site_source_name}}&utm_medium=paid&utm_campaign=${c.utmCampaign ?? c.name}&utm_content=${ad.name}`

// The words of an ad with its picture or its video. With two cuts of a video the tall one (9:16) goes to
// stories and Reels and the other (4:5) everywhere else.
async function creativeOf(c, ad, made) {
  const link = ad.link ?? c.link
  const cta = ad.cta ?? c.cta
  const file = (path) => resolve(DIR, path)
  const video = (path) => once(made.videos, path, () => uploadVideo(file(path)))
  const page = { page_id: PAGE, instagram_user_id: process.env.META_INSTAGRAM_ID || undefined }

  if (ad.video && ad.videoFeed) {
    const tall = await video(ad.video)
    const feed = await video(ad.videoFeed)
    return {
      object_story_spec: page,
      asset_feed_spec: {
        ad_formats: ['SINGLE_VIDEO'],
        optimization_type: 'PLACEMENT',
        videos: [
          { video_id: tall, thumbnail_url: await thumbnailOf(tall), adlabels: [{ name: 'tall' }] },
          { video_id: feed, thumbnail_url: await thumbnailOf(feed), adlabels: [{ name: 'feed' }] },
        ],
        bodies: [{ text: ad.message }],
        titles: [{ text: ad.headline }],
        descriptions: [{ text: ad.description }],
        link_urls: [{ website_url: link }],
        call_to_action_types: [cta],
        asset_customization_rules: [
          {
            customization_spec: {
              publisher_platforms: ['facebook', 'instagram'],
              facebook_positions: ['story', 'facebook_reels'],
              instagram_positions: ['story', 'reels'],
            },
            video_label: { name: 'tall' },
          },
          { customization_spec: {}, video_label: { name: 'feed' } },
        ],
      },
    }
  }

  if (ad.video) {
    const id = await video(ad.video)
    return {
      object_story_spec: {
        ...page,
        video_data: {
          video_id: id,
          image_url: await thumbnailOf(id),
          message: ad.message,
          title: ad.headline,
          link_description: ad.description,
          call_to_action: { type: cta, value: { link } },
        },
      },
    }
  }

  const image = ad.image ?? c.image
  const imageHash = /^https?:/.test(image) ? undefined : await once(made.images, image, () => uploadImage(file(image)))
  return {
    object_story_spec: {
      ...page,
      link_data: {
        link,
        message: ad.message,
        name: ad.headline,
        description: ad.description,
        image_hash: imageHash,
        picture: imageHash ? undefined : image,
        call_to_action: { type: cta, value: { link } },
      },
    },
  }
}

async function create(only) {
  for (const c of campaigns(only)) {
    const made = dryRun ? {} : (state[c.name] ??= {})
    made.adsets ??= {}
    made.creatives ??= {}
    made.ads ??= {}
    made.videos ??= {}
    made.images ??= {}
    // Showing by the hour is possible only with a budget for the whole run, and that one is the ad set's own.
    const whole = c.lifetimeBudget !== undefined

    const campaignId = await once(made, 'campaign', async () =>
      (await api('POST', `${ACCOUNT}/campaigns`, {
        name: c.name,
        objective: c.objective,
        status: 'PAUSED',
        special_ad_categories: [],
        // The account's currency in minor units; a daily budget is shared by the campaign's audiences.
        daily_budget: whole ? undefined : Math.round(c.dailyBudget * 100),
        bid_strategy: whole ? undefined : 'LOWEST_COST_WITHOUT_CAP',
        is_adset_budget_sharing_enabled: whole ? false : undefined,
      })).id)

    for (const ad of c.ads) {
      await once(made.creatives, ad.name, async () =>
        (await api('POST', `${ACCOUNT}/adcreatives`, {
          name: `${c.name} / ${ad.name}`,
          ...(await creativeOf(c, ad, made)),
          url_tags: urlTags(c, ad),
        })).id)
    }

    for (const audience of c.audiences) {
      const adsetId = await once(made.adsets, audience.name, async () =>
        (await api('POST', `${ACCOUNT}/adsets`, {
          name: `${c.name} / ${audience.name}`,
          campaign_id: campaignId,
          status: 'PAUSED',
          billing_event: 'IMPRESSIONS',
          optimization_goal: c.optimizationGoal,
          destination_type: 'WEBSITE',
          promoted_object: c.pixelId ? { pixel_id: c.pixelId, custom_event_type: c.pixelEvent } : undefined,
          // Each audience of such a campaign gets the whole sum for itself.
          lifetime_budget: whole ? Math.round(c.lifetimeBudget * 100) : undefined,
          bid_strategy: whole ? 'LOWEST_COST_WITHOUT_CAP' : undefined,
          end_time: c.days ? endTime(c) : undefined,
          pacing_type: c.schedule ? ['day_parting'] : undefined,
          adset_schedule: schedule(c),
          targeting: await targeting(audience),
        })).id)

      for (const ad of c.ads) {
        await once(made.ads, `${audience.name} / ${ad.name}`, async () =>
          (await api('POST', `${ACCOUNT}/ads`, {
            name: `${audience.name} / ${ad.name}`,
            adset_id: adsetId,
            creative: { creative_id: made.creatives[ad.name] },
            status: 'PAUSED',
          })).id)
      }
    }
    if (!dryRun) console.log(`${c.name}: created, PAUSED — campaign ${campaignId}. Review it in Ads Manager, then: node meta-ads.mjs launch ${c.name}`)
  }
}

function created(name) {
  if (!state[name]?.campaign) throw new Error(`"${name}" is not created yet — run: node meta-ads.mjs create ${name ?? ''}`)
  return state[name]
}

async function launch(name) {
  const made = created(name)
  // The end date is a calendar one: counted again from now, so the budget is spread over the whole run
  // however long the campaign waited on pause.
  const [c] = campaigns(name)
  if (c.days) for (const id of Object.values(made.adsets)) await api('POST', id, { end_time: endTime(c) })
  for (const id of [...Object.values(made.ads), ...Object.values(made.adsets), made.campaign]) {
    await api('POST', id, { status: 'ACTIVE' })
  }
  console.log(`${name}: ACTIVE${c.days ? ` until ${endTime(c)}` : ''}`)
}

async function pause(name) {
  await api('POST', created(name).campaign, { status: 'PAUSED' })
  console.log(`${name}: PAUSED`)
}

async function stats() {
  for (const [name, made] of Object.entries(state)) {
    if (!made.campaign) continue
    const { effective_status } = await api('GET', made.campaign, { fields: 'effective_status' })
    const { data } = await api('GET', `${made.campaign}/insights`, {
      fields: 'impressions,reach,clicks,ctr,cpc,spend',
      date_preset: 'maximum',
    })
    console.log(name, effective_status, data[0] ?? 'no results yet')
  }
}

async function check() {
  const me = await api('GET', 'me', { fields: 'name' })
  const account = await api('GET', ACCOUNT, { fields: 'name,currency,timezone_name,account_status,min_daily_budget' })
  const page = await api('GET', PAGE, { fields: 'name' })
  console.log(`token:   ${me.name}`)
  console.log(`account: ${account.name} — ${account.currency}, ${account.timezone_name}, status ${account.account_status} (1 = active)`)
  console.log(`         smallest daily budget: ${account.min_daily_budget / 100} ${account.currency}`)
  console.log(`page:    ${page.name}`)
}

async function search(query) {
  const { data } = await api('GET', `${ACCOUNT}/targetingsearch`, { q: query, limit: 25 })
  for (const { id, name, type, path, audience_size_lower_bound: from, audience_size_upper_bound: to } of data) {
    console.log(`${JSON.stringify({ id, name, type })},   // ${(path ?? []).join(' > ')} · ${from}–${to} people`)
  }
}

async function locales(query) {
  const { data } = await api('GET', 'search', { type: 'adlocale', q: query })
  for (const { key, name } of data) console.log(`${key}   // ${name}`)
}

const [command, ...args] = process.argv.slice(2)
const arg = args.join(' ') || undefined
/** One local file into the ad account, straight from this machine — no public address needed. */
async function upload(file) {
  if (!existsSync(file)) throw new Error(`No such file: ${file}`)
  if (/\.(mp4|mov)$/i.test(file)) console.log(`video_id ${await uploadVideo(file)}   // ${basename(file)}`)
  else console.log(`image_hash ${await uploadImage(file)}   // ${basename(file)}`)
}

/** A path with its own query (`search?type=…&q=…`) split into the path and its params. */
function pathAndQuery(raw) {
  const [path, query = ''] = raw.split('?')
  return [path, Object.fromEntries(new URLSearchParams(query))]
}

/** Any Graph read, printed as JSON — what campaigns, ad sets, ads and videos look like now. */
async function get() {
  const [raw, fields] = args
  const [path, params] = pathAndQuery(raw)
  console.log(JSON.stringify(await api('GET', path, { ...params, ...(fields ? { fields } : {}) }), null, 2))
}

/** Any Graph write. New objects should be created with status PAUSED; switching on is the owner's. */
async function post() {
  const [path, ...rest] = args
  const text = rest.join(' ')
  const params = JSON.parse(text.startsWith('@') ? readFileSync(text.slice(1), 'utf8') : text)
  console.log(JSON.stringify(await api('POST', path, params), null, 2))
}

/** The words of a post: what follows «## Текст» in a post's notes (`projects/pulsar-kids/marketing-handoff/<lang>/posts/…/post.md`), or the whole file. */
function postText(file) {
  const text = readFileSync(file, 'utf8')
  const at = text.indexOf('## Текст')
  return (at < 0 ? text : text.slice(at + '## Текст'.length)).trim()
}

/** The Page's own token — Meta asks for it on the Page's posts, profile and photos. */
async function pageToken() {
  const { data: pages } = await api('GET', 'me/accounts', { fields: 'id,access_token' })
  const token = pages.find((page) => page.id === PAGE)?.access_token
  if (!token) throw new Error('No Page token: the system user needs the Page assigned with full control')
  return token
}

/** Any call as the Page: `page GET <path> [fields]`, `page POST <path> <json|@file>`, `page DELETE <path>`. */
async function pageCall() {
  const [method, raw, ...rest] = args
  const token = await pageToken()
  const [path, query] = pathAndQuery(raw)
  const text = rest.join(' ')
  const params = method === 'GET' ? { ...query, ...(text ? { fields: text } : {}) } : text ? JSON.parse(text.startsWith('@') ? readFileSync(text.slice(1), 'utf8') : text) : {}
  const body = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) body.set(key, typeof value === 'object' ? JSON.stringify(value) : String(value))
  const headers = { Authorization: `Bearer ${token}` }
  const res = method === 'GET' ? await fetch(`${API}/${path}?${body}`, { headers }) : await fetch(`${API}/${path}`, { method, headers, body })
  console.log(JSON.stringify(unwrap(path, await res.json()), null, 2))
}

/** A post on the Page with up to ten pictures: each is uploaded unpublished, then the post carries them all. */
async function pagePost() {
  const at = args[0]?.startsWith('--at=') ? new Date(args.shift().slice('--at='.length)) : null
  if (at && Number.isNaN(at.getTime())) throw new Error('--at needs a date and time, e.g. --at=2026-10-20T19:30:00-05:00')
  const [file, ...pictures] = args
  if (!pictures.length) throw new Error('page-post needs the text file and at least one picture')
  const { data: pages } = await api('GET', 'me/accounts', { fields: 'id,access_token' })
  const pageToken = pages.find((page) => page.id === PAGE)?.access_token
  if (!pageToken) throw new Error('No Page token: the system user needs the Page assigned with full control')
  const { data: granted } = await api('GET', 'me/permissions')
  if (!granted.some((p) => p.permission === 'pages_manage_posts' && p.status === 'granted')) {
    throw new Error('The token lacks pages_manage_posts: generate it again for the system user with that permission ticked')
  }
  const media = []
  for (const picture of pictures) {
    const form = new FormData()
    form.set('published', 'false')
    // A picture of a scheduled post must be uploaded as temporary, or Meta refuses the schedule.
    if (at) form.set('temporary', 'true')
    form.set('source', new Blob([readFileSync(picture)]), basename(picture))
    const res = await fetch(`${API}/${PAGE}/photos`, { method: 'POST', headers: { Authorization: `Bearer ${pageToken}` }, body: form })
    media.push({ media_fbid: unwrap('photos', await res.json()).id })
  }
  const body = new URLSearchParams({ message: postText(file), attached_media: JSON.stringify(media) })
  if (at) {
    body.set('published', 'false')
    body.set('scheduled_publish_time', String(Math.floor(at.getTime() / 1000)))
  }
  const res = await fetch(`${API}/${PAGE}/feed`, { method: 'POST', headers: { Authorization: `Bearer ${pageToken}` }, body })
  const { id } = unwrap('feed', await res.json())
  const { permalink_url } = at ? {} : unwrap(id, await (await fetch(`${API}/${id}?fields=permalink_url`, { headers: { Authorization: `Bearer ${pageToken}` } })).json())
  console.log(at ? `scheduled ${id} for ${at.toISOString()}` : `post ${id}\n${permalink_url}`)
}

const commands = { check, search, locales, create, launch, pause, stats, upload, get, post, page: pageCall, 'page-post': pagePost, plan: create }

try {
  if (!commands[command]) {
    console.log(USAGE)
    process.exit(command ? 1 : 0)
  }
  if ((command === 'search' || command === 'locales' || command === 'launch' || command === 'pause' || command === 'upload' || command === 'get' || command === 'post' || command === 'page-post' || command === 'page') && !arg) {
    throw new Error(`"${command}" needs an argument.\n\n${USAGE}`)
  }
  dryRun = command === 'plan'
  if (!dryRun) requireEnv()
  await commands[command](arg)
} catch (error) {
  console.error(error.message)
  process.exit(1)
}
