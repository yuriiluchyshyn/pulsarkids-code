import type { FeatureIconId } from '@pulsar/ui/feature-icons';
import { MIC_ON, TIPS_ON, useGameStore } from '@/core/child/store/useGameStore';
import { useT } from '@/core/translator';
import { IconTitle } from '@/components/ui/IconTitle';
import { TitleWithInfo } from '@/components/ui/InfoTip';
import { Modal } from '@/components/ui/Modal';
import { SwitchRow } from '@/components/ui/SwitchRow';
import { PermissionsIcon } from '@/components/ui/PermissionsIcon';
import styles from './AccessModal.module.css';

/** One setting: its name with «?», and one button that is on or off and says which. */
function Setting({ icon, off, title, hint, on, words, onToggle }: {
  icon: FeatureIconId;
  /** The icon of the state «off». */
  off: FeatureIconId;
  title: string;
  hint: string;
  on: boolean;
  words: { on: string; off: string };
  onToggle: (on: boolean) => void;
}) {
  return (
    <div className={styles.setting}>
      <TitleWithInfo info={hint} label={title}>
        <IconTitle icon={icon}>{title}</IconTitle>
      </TitleWithInfo>
      <SwitchRow icon={icon} off={off} label={title} text={on ? words.on : words.off} on={on} onToggle={onToggle} />
    </div>
  );
}

/** What the chosen child may use — the microphone — and the tips of the interface. Saved with the rest by «Зберегти». */
export function AccessModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  const tipsOn = useGameStore((s) => s.treasures.includes(TIPS_ON));
  const setInterfaceTips = useGameStore((s) => s.setInterfaceTips);
  const micOn = useGameStore((s) => s.treasures.includes(MIC_ON));
  const setMicAllowed = useGameStore((s) => s.setMicAllowed);
  return (
    <Modal open={open} onClose={onClose} title={t('parent.access.title')} icon={<PermissionsIcon />} size="lg" tone="plain">
      <div className={styles.grid}>
        <Setting
          icon="mic"
          off="micOff"
          title={t('parent.access.mic.title')}
          hint={t('parent.access.mic.hint')}
          on={micOn}
          words={{ on: t('parent.access.mic.on'), off: t('parent.access.mic.off') }}
          onToggle={setMicAllowed}
        />
        <Setting
          icon="hint"
          off="eyeOff"
          title={t('parent.interfaceTips.title')}
          hint={t('parent.interfaceTips.hint')}
          on={tipsOn}
          words={{ on: t('parent.interfaceTips.on'), off: t('parent.interfaceTips.off') }}
          onToggle={setInterfaceTips}
        />
      </div>
    </Modal>
  );
}
