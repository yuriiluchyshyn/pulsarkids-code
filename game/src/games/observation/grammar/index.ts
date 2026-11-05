import { subjectTexts } from '../../shared/templateModule';
import { en } from './en';
import { pl } from './pl';
import type { ObservationTexts } from './types';
import { uk } from './uk';

/** What the Observation galaxy says in a language: `observationTexts(lang)`. */
export const observationTexts = subjectTexts<ObservationTexts>({ uk, en, pl });
