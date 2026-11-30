import { FeatureIcon } from './FeatureIcon';

/** The drawn girl or boy in place of 👧 and 👦. */
export function GenderIcon({ gender, className }: { gender?: string | null; className?: string }) {
  return <FeatureIcon id={gender === 'boy' ? 'boy' : 'girl'} className={className} />;
}
