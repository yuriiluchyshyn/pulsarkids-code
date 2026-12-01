// The look of every letter of Pulsar Kids: the head with the mark, cards, buttons, the foot. Tables and inline styles only,
// one column of 600 px; what a mail client may drop (gradients, <style>) has a plain colour under it.
// Used by engagement-templates.mjs and service-templates.mjs, which write pulsar-kids-mail-templates/resend/.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PULSAR } from '../pulsar-kids-ui/src/colors.ts';

export const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'pulsar-kids-mail-templates', 'resend');
export const PICTURES = 'https://pulsarkids.com/brand/mail/';
export const C = { page: '#F4F2FB', paper: '#FFFFFF', box: '#F8F7FC', line: '#E9E5F5', title: '#1E1B4B', text: '#374151', soft: '#6B7280', accent: '#7C3AED', tint: '#F5F3FF', link: '#6D28D9', head: '#2E1065', sun: '#FACC15' };
/** The paywall's colours (`game/src/components/paywall/{Paywall,PlanCards}.module.css` on the default theme): its card, the frame, the gold button. */
export const PAY = { ground: '#0b1026', frame: '#1b2036', edge: PULSAR.brand, ink: PULSAR.ink, soft: PULSAR.soft, accent: PULSAR.accent, pill: PULSAR.sun, gold: '#fecb4a', goldFrom: '#fde047', goldTo: '#ffb347', onGold: '#2a1060' };
export const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const MONO = "'SFMono-Regular', Menlo, Consolas, 'Courier New', monospace";

export const p = (text, style = '') => `<p style="margin:0 0 16px 0; font-family:${FONT}; font-size:16px; line-height:1.55; color:${C.text};${style}">${text}</p>`;
export const h1 = (text) => `<h1 style="margin:0 0 16px 0; font-family:${FONT}; font-size:24px; font-weight:800; line-height:1.25; color:${C.title};">${text}</h1>`;
export const small = (text) => p(text, ` font-size:13px; line-height:1.5; color:${C.soft};`);
/** A text of several lines, as the API gives it. */
export const lines = (name, style = '') => p(`{{{${name}}}}`, ` white-space:pre-line;${style}`);
export const link = (url, text) => `<a href="{{{${url}}}}" target="_blank" style="color:${C.link}; text-decoration:underline;">${text}</a>`;

/** What a button looks like: `play` — the way to the game; `pay` — the paywall's gold pill, the way to a plan. */
const LOOK = {
  play: { ground: C.accent, ink: '#FFFFFF', image: '', radius: 12, weight: 700, arc: 25 },
  pay: { ground: PAY.gold, ink: PAY.onGold, image: ` background-image:linear-gradient(135deg, ${PAY.goldFrom}, ${PAY.goldTo});`, radius: 999, weight: 800, arc: 50 },
};
export const button = (url, text, margin = '6px 0 22px 0', look = LOOK.play) => `<table role="presentation" class="wide" cellpadding="0" cellspacing="0" border="0" style="margin:${margin};"><tr><td>
<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="{{{${url}}}}" style="height:48px;v-text-anchor:middle;width:320px;" arcsize="${look.arc}%" stroke="f" fillcolor="${look.ground}"><w:anchorlock/><center style="color:${look.ink};font-family:sans-serif;font-size:16px;font-weight:bold;">${text}</center></v:roundrect><![endif]-->
<!--[if !mso]><!--><a href="{{{${url}}}}" target="_blank" class="cta" style="display:inline-block; background-color:${look.ground};${look.image} color:${look.ink}; font-family:${FONT}; font-weight:${look.weight}; font-size:16px; line-height:1.3; text-align:center; text-decoration:none; padding:15px 28px; border-radius:${look.radius}px;">${text}</a><!--<![endif]-->
</td></tr></table>`;
/** The button that leads to a plan. */
export const payButton = (url, text, margin) => button(url, text, margin, LOOK.pay);

/** A thesis and a line under it, its picture on the left. */
export const point = (icon, title, text) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 10px 0;"><tr><td bgcolor="${C.box}" style="background-color:${C.box}; border:1px solid ${C.line}; border-left:4px solid ${C.accent}; border-radius:12px; padding:14px 16px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td width="40" valign="top" style="padding-right:12px;"><img src="${PICTURES}${icon}.png" width="36" height="36" alt="" style="display:block; width:36px; height:36px;" /></td>
<td valign="top" style="font-family:${FONT}; font-size:15px; line-height:1.5; color:${C.text};"><strong style="display:block; font-size:16px; color:${C.title};">${title}</strong>${text}</td>
</tr></table></td></tr></table>`;

/** A card with a title over a text; `tone` — the colour of its edge and ground. */
export const card = (title, body, { edge = C.accent, ground = C.tint } = {}) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px 0;"><tr><td bgcolor="${ground}" style="background-color:${ground}; border-left:4px solid ${edge}; border-radius:12px; padding:16px 18px;">
${title ? `<p style="margin:0 0 6px 0; font-family:${FONT}; font-size:16px; font-weight:800; line-height:1.35; color:${C.title};">${title}</p>\n` : ''}${body}
</td></tr></table>`;
/** The text inside a card. */
export const inCard = (text) => p(text, ' margin:0; white-space:pre-line;');

/** A card of the paywall: its night ground and an even edge. */
export const payCard = (body) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px 0; border-collapse:separate;"><tr><td bgcolor="${PAY.ground}" style="background-color:${PAY.ground}; border:2px solid ${PAY.edge}; border-radius:20px; padding:18px;">
${body}
</td></tr></table>`;
/** A small line on it. */
export const payLine = (text, colour = PAY.soft) => `<p style="margin:4px 0 0 0; font-family:${FONT}; font-size:14px; line-height:1.45; color:${colour};">${text}</p>`;

/** The way to the payment of Family from a letter without prices: its two periods side by side, one under another on a phone. */
export const planCard = (title, year, month, note) => payCard(`<p style="margin:0 0 12px 0; font-family:${FONT}; font-size:17px; font-weight:800; line-height:1.35; color:${PAY.ink};">${title}</p>
<table role="presentation" class="wide" cellpadding="0" cellspacing="0" border="0"><tr><td class="stack" valign="top" style="padding:0 10px 0 0;">${payButton('YEAR_URL', year, '0')}</td><td class="stack" valign="top" style="padding:0;">${payButton('MONTH_URL', month, '0')}</td></tr></table>
${payLine(note)}`);

/** «Just for you»: the line over the periods when the letter carries personal codes (empty without them). */
export const personal = (name) => `<p style="margin:0 0 12px 0; font-family:${FONT}; font-size:16px; font-weight:800; line-height:1.4; color:${C.link};">{{{${name}}}}</p>`;

/** A period of a plan as the paywall shows it: its name as a pill, the sum big with the usual (in the EU, the lowest of 30 days) struck through beside it with what it is for beside it, the lowest price of 30 days right under it (empty where it is not said), the price after, the code (empty — none). */
export const period = (name, text) => payCard(`<p style="margin:0 0 10px 0;"><span style="display:inline-block; background-color:${PAY.pill}; color:${PAY.onGold}; font-family:${FONT}; font-size:14px; font-weight:800; line-height:1.3; padding:4px 12px; border-radius:999px;">{{{${name}_TITLE}}}</span></p>
<p style="margin:0; font-family:${FONT}; font-size:16px; line-height:1.3; color:${PAY.ink};"><strong style="font-size:30px; font-weight:800; white-space:nowrap; color:${PAY.ink};">{{{${name}_PRICE}}}</strong> <s style="font-size:18px; white-space:nowrap; color:${PAY.soft};">{{{${name}_WAS}}}</s> {{{${name}_FOR}}}</p>
${payLine(`{{{${name}_LOWEST}}}`, PAY.ink)}
${payLine(`{{{${name}_THEN}}}`)}
<p style="margin:10px 0 0 0; font-family:${MONO}; font-size:20px; font-weight:700; letter-spacing:2px; line-height:1.3; color:${PAY.accent};">{{{${name}_CODE}}}</p>
${payButton(`${name}_URL`, text, '14px 0 0 0')}`);

/**
 * Pictures side by side, one under another on a phone. Where a mail client keeps radio buttons (Apple Mail) they become
 * a carousel: everything that hides a card asks for `:checked`, so a client that drops it shows all the cards.
 */
export function gallery(items) {
  const marks = items.map((_, i) => i + 1);
  const shown = marks.map((n) => `.pk-r${n}:checked ~ .pk-tabs`).join(', ');
  const others = marks.flatMap((n) => marks.filter((m) => m !== n).map((m) => `.pk-r${n}:checked ~ .pk-cards .pk-c${m}`)).join(', ');
  const on = marks.map((n) => `.pk-r${n}:checked ~ .pk-tabs .pk-t${n}`).join(', ');
  const wide = marks.map((n) => `.pk-r${n}:checked ~ .pk-cards .pk-c${n}`).join(', ');
  const style = `<style type="text/css">
    ${shown} { display: block !important; max-height: none !important; overflow: visible !important; }
    ${others} { display: none !important; }
    ${wide} { width: 100% !important; max-width: 100% !important; }
    ${marks.map((n) => `.pk-r${n}:checked ~ .pk-cards .pk-c${n} img`).join(', ')} { width: 240px !important; }
    ${on} { background-color: ${C.accent} !important; color: #FFFFFF !important; }
  </style>`;
  const radios = marks.map((n) => `<input type="radio" name="pk-tasks" id="pk-r${n}" class="pk-r${n}"${n === 1 ? ' checked="checked"' : ''} style="display:none; max-height:0; visibility:hidden; mso-hide:all;" />`).join('');
  const tabs = `<div class="pk-tabs" style="display:none; max-height:0; overflow:hidden; mso-hide:all; text-align:center; white-space:nowrap; padding:0 0 12px 0;">${items.map((one, i) => `<label for="pk-r${i + 1}" class="pk-t${i + 1}" style="display:inline-block; margin:0 3px; padding:8px 14px; border-radius:999px; background-color:${C.line}; font-family:${FONT}; font-size:14px; font-weight:700; color:${C.title}; cursor:pointer;">${one.title}</label>`).join('')}</div>`;
  const cards = items
    .map((one, i) => `${i ? '<!--[if mso]></td><td width="172" valign="top"><![endif]-->' : ''}<div class="pk-c pk-c${i + 1}" style="display:inline-block; width:100%; max-width:172px; vertical-align:top; margin:0 0 14px 0;"><a href="{{{BUTTON_URL}}}" target="_blank" style="text-decoration:none;"><img src="${PICTURES}tasks/${one.picture}.png" width="150" alt="${one.alt}" class="pk-shot" style="display:block; width:150px; max-width:100%; height:auto; margin:0 auto 10px auto;" /></a><p style="margin:0; padding:0 8px; font-family:${FONT}; font-size:14px; line-height:1.45; text-align:center; color:${C.text};"><strong style="display:block; color:${C.title};">${one.title}</strong>${one.text}</p></div>`)
    .join('\n');
  return `${style}
<div style="margin:0 0 8px 0;">${'<!--[if !mso]><!-->'}${radios}${tabs}${'<!--<![endif]-->'}<div class="pk-cards" style="text-align:center; font-size:0;"><!--[if mso]><table role="presentation" width="516" cellpadding="0" cellspacing="0" border="0"><tr><td width="172" valign="top"><![endif]-->
${cards}
<!--[if mso]></td></tr></table><![endif]--></div></div>`;
}

/** `foot` — why the letter came and, for a mailing, the way to stop it. */
export const page = (lang, body, foot) => `<!DOCTYPE html>
<html lang="${lang}" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <meta name="x-apple-disable-message-reformatting" />
  <title>Pulsar Kids</title>
  <!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
  <style type="text/css">
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { border: 0; outline: none; text-decoration: none; }
    body { margin: 0; padding: 0; width: 100% !important; background-color: ${C.page}; }
    @media only screen and (max-width: 480px) { .pad { padding: 22px 18px !important; } .outer { padding: 0 !important; } .sheet { border-radius: 0 !important; } .wide { width: 100% !important; } .cta { display: block !important; width: 100% !important; box-sizing: border-box !important; } .stack { display: block !important; width: 100% !important; padding: 0 0 10px 0 !important; } .pk-tabs label { font-size: 12px !important; padding: 8px 9px !important; margin: 0 1px !important; } .pk-c { max-width: 100% !important; } .pk-shot { width: 200px !important; } }
    @media only screen and (max-width: 350px) { .pk-tabs label { font-size: 11px !important; padding: 7px 6px !important; } }
  </style>
</head>
<body bgcolor="${C.page}" style="margin:0; padding:0; background-color:${C.page};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.page}"><tr><td align="center" class="outer" style="padding:20px 10px;">
    <!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td><![endif]-->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="sheet" bgcolor="${C.paper}" style="max-width:600px; width:100%; background-color:${C.paper}; border-radius:18px; overflow:hidden;">
      <tr><td bgcolor="${C.head}" class="head" align="left" style="background-color:${C.head}; background-image:linear-gradient(100deg, #1e0a45, #4c1d95); border-radius:18px 18px 0 0; padding:16px 24px;">
        <a href="https://pulsarkids.com" target="_blank" style="text-decoration:none;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
          <td valign="middle" style="padding-right:12px;"><img src="${PICTURES}logo-spin.gif" width="48" height="48" alt="" style="display:block; width:48px; height:48px;" /></td>
          <td valign="middle" style="font-family:${FONT}; font-size:22px; font-weight:800; line-height:1;"><span style="color:#FFFFFF;">Pulsar</span> <span style="color:${C.sun};">Kids</span></td>
        </tr></table></a>
      </td></tr>
      <tr><td class="pad" align="left" style="padding:28px 28px 26px 28px;">
${body.flat().join('\n')}
        <p style="margin:26px 0 0 0; padding:14px 0 0 0; border-top:1px solid ${C.line}; font-family:${FONT}; font-size:12px; line-height:1.5; color:${C.soft};">${foot ? `${foot}<br />` : ''}Pulsar Kids, ul. Józefa Chełmońskiego 146/25, 31-348 Kraków, Poland · <a href="mailto:hello@pulsarkids.com" style="color:${C.soft};">hello@pulsarkids.com</a></p>
      </td></tr>
    </table>
    <!--[if mso]></td></tr></table><![endif]-->
  </td></tr></table>
</body>
</html>
`;

/** Why the letter came, and the page of the switches. */
export const manage = (why, text) => `${why} <a href="{{{MANAGE_URL}}}" target="_blank" style="color:${C.link}; text-decoration:underline;">${text}</a>`;
