import type { FeatureIconId } from '@pulsar/brand/feature-icons';
import { useT } from '@/core/translator';
import { IconTitle } from '@/components/ui/IconTitle';
import { TitleWithInfo } from '@/components/ui/InfoTip';
import { SwitchRow } from '@/components/ui/SwitchRow';
import { useGameStore } from '@/core/child/store/useGameStore';
import { useVoiceChannel } from '@/core/audio/useSpeech';
import { VOICE_CHANNELS, type VoiceChannel } from '@/core/audio/voiceChannels';
import styles from './AudioSettings.module.css';

const CHANNEL_ICON: Record<VoiceChannel, FeatureIconId> = { selections: 'tap', taskPrompt: 'numbers', taskIntro: 'book', hint: 'hint' };

/** The voice of one part of the game: on only while the whole voice is. */
function ChannelSwitch({ channel }: { channel: VoiceChannel }) {
  const t = useT();
  const { channelOn, masterOn, toggle } = useVoiceChannel(channel);
  const name = t(`voiceChannel.${channel}`);
  return <SwitchRow icon={CHANNEL_ICON[channel]} label={name} text={name} on={masterOn && channelOn} disabled={!masterOn} onToggle={toggle} />;
}

/** All of the child's sound, voice and text labels — the content of a window of the parents' cabinet. */
export function AudioSettings() {
  const t = useT();
  const settings = useGameStore((s) => s.settings);
  const updateSettings = useGameStore((s) => s.updateSettings);

  return (
    <div className={styles.sections}>
      <section>
        <h3 className={styles.sectionTitle}>
          <IconTitle icon="voice">{t('audio.general')}</IconTitle>
        </h3>
        <div className={styles.grid}>
          <SwitchRow icon="effects" off="effectsOff" label={t('audio.effects')} text={t('audio.effects')} on={settings.soundOn} onToggle={(soundOn) => updateSettings({ soundOn })} />
          <SwitchRow icon="speech" off="speechOff" label={t('audio.voice')} text={t('audio.voice')} on={settings.voiceOn} onToggle={(voiceOn) => updateSettings({ voiceOn })} />
        </div>
      </section>

      <section>
        <h3 className={styles.sectionTitle}>
          <TitleWithInfo info={t('audio.sectionsHint')} label={t('audio.sections')}>
            <IconTitle icon="mic">{t('audio.sections')}</IconTitle>
          </TitleWithInfo>
        </h3>
        {/* With the voice off this is not an explanation but what is going on: it stays in sight. */}
        {!settings.voiceOn && <p className={styles.hint}>{t('audio.sectionsOff')}</p>}
        <div className={styles.grid}>
          {VOICE_CHANNELS.map((ch) => (
            <ChannelSwitch key={ch.id} channel={ch.id} />
          ))}
        </div>
      </section>

      <div className={styles.grid}>
        <section>
          <h3 className={styles.sectionTitle}>
            <TitleWithInfo info={t('audio.ttsHint')} label={t('audio.ttsButtons')}>
              <IconTitle icon="voice">{t('audio.ttsButtons')}</IconTitle>
            </TitleWithInfo>
          </h3>
          <SwitchRow icon="voice" off="voiceOff" label={t('audio.ttsButtons')} text={settings.ttsButtons ? t('audio.ttsOn') : t('audio.ttsOff')} on={settings.ttsButtons} onToggle={(ttsButtons) => updateSettings({ ttsButtons })} />
        </section>
        <section>
          <h3 className={styles.sectionTitle}>
            <TitleWithInfo info={t('audio.captionsHint')} label={t('audio.captions')}>
              <IconTitle icon="letters">{t('audio.captions')}</IconTitle>
            </TitleWithInfo>
          </h3>
          <SwitchRow icon="letters" off="lettersOff" label={t('audio.captions')} text={settings.showText ? t('audio.captionsOn') : t('audio.captionsOff')} on={settings.showText} onToggle={(showText) => updateSettings({ showText })} />
        </section>
      </div>
    </div>
  );
}
