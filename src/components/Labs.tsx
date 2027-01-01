import type { BranchItem } from '../data/branches';
import type { LessonSection } from '../data/curriculum';
import { Calculus } from './Calculus';
import { Functions } from './Functions';
import { LinearAlgebra } from './LinearAlgebra';
import { Probability } from './Probability';

export function labFor(branch: BranchItem, section: LessonSection): string | null {
  if (section.id === 'geo-1-2') return 'Geometry lab';
  if (
    branch.pathway === 'algebra' ||
    branch.slug === 'trigonometry' ||
    branch.slug.includes('pre_calculus')
  ) {
    return 'Function studio';
  }
  if (branch.pathway === 'calculus') return 'Calculus observatory';
  if (branch.slug.startsWith('linear_algebra')) return 'Linear algebra';
  if (branch.slug.includes('statistic') || branch.slug === 'game_theory') {
    return 'Probability simulator';
  }
  return null;
}

export function Lab({ name, section }: { name: string; section?: LessonSection }) {
  if (name === 'Calculus observatory') {
    return <Calculus surface={section?.id.startsWith('mvc')} />;
  }
  if (name === 'Probability simulator') {
    return <Probability />;
  }
  if (name === 'Linear algebra') {
    return <LinearAlgebra />;
  }
  return (
    <section aria-label={name}>
      <Functions
        initial={
          section?.title.includes('Slope')
            ? 'Line'
            : section?.id.startsWith('trig')
              ? 'Sine'
              : 'Parabola'
        }
      />
    </section>
  );
}
