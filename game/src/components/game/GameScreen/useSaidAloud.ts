import { useCallback, useEffect, useRef, useState } from 'react';
import type { SpeechLang } from '@/core/audio/SpeechEngine';
import { voice } from '@/core/audio/voice';
import type { VoiceChannel } from '@/core/audio/voiceChannels';
import { beatCeilingMs } from '@/core/game/hints/script';

/**
 * A phrase about the task that the board waits for — the task itself, the
 * module's how-to. `say` says it if the parent's switches allow it; `saying`
 * is true from then until it is over, however it ends (spoken to the end, cut
 * off by another phrase, refused) and never longer than `beatCeilingMs`, so
 * the board the shell holds meanwhile cannot get stuck.
 */
export function useSaidAloud(channel: VoiceChannel) {
  const [saying, setSaying] = useState(false);
  const ticket = useRef(0);
  const ceiling = useRef<number>();

  const over = useCallback((mine: number) => {
    if (mine !== ticket.current) return;
    window.clearTimeout(ceiling.current);
    setSaying(false);
  }, []);

  const say = useCallback(
    (text: string, lang?: SpeechLang) => {
      if (!voice.allowed(channel) || !voice.supported) return;
      const mine = ++ticket.current;
      setSaying(true);
      window.clearTimeout(ceiling.current);
      ceiling.current = window.setTimeout(() => over(mine), beatCeilingMs(text));
      // A help line is not cut by a tap on a word (Tap-to-Read); a prompt is.
      voice.speak(text, () => over(mine), lang, { firm: channel === 'hint' });
    },
    [channel, over],
  );

  useEffect(
    () => () => {
      ticket.current += 1;
      window.clearTimeout(ceiling.current);
    },
    [],
  );

  return { say, saying };
}
