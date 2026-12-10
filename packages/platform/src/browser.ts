/** What the site and the game keep on a visitor's device, each reading what the other wrote. */
export { readLangChoice, rememberLangChoice } from './browser/langChoice.ts';
export { readSource, saveSource } from './browser/source.ts';
export { readConsent, storeConsent } from './browser/consent.ts';
export { apiInfo, stampApiInfo, type ApiInfo } from './browser/apiInfo.ts';
export { AD_CLICK_KEY, AD_CLICK_LIFE_MS, readAdClick, rememberAdClick, writeAdClick, type AdClick } from './browser/adClick.ts';
