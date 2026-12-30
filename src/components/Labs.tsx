import { useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { Calculus } from './Calculus';
import { LinearAlgebra } from './LinearAlgebra';
import { Probability } from './Probability';
import type { BranchItem } from '../data/branches';
import type { LessonSection } from '../data/curriculum';
import { Functions } from './Functions';

export function labFor(branch: BranchItem, section: LessonSection) {
  if (section.id === 'geo-1-2') return 'Geometry lab';
  if (
    branch.pathway === 'algebra' ||
    branch.slug === 'trigonometry' ||
    branch.slug.includes('pre_calculus')
  )
    return 'Function studio';
  if (branch.pathway === 'calculus') return 'Calculus observatory';
  if (branch.slug.startsWith('linear_algebra')) return 'Linear algebra';
  if (branch.slug.includes('statistic') || branch.slug === 'game_theory')
    return 'Probability simulator';
  return null;
}

export function Lab({ name, section }: { name: string; section?: LessonSection }) {
  if (name === 'Calculus observatory') return <Calculus surface={section?.id.startsWith('mvc')} />;
  if (name === 'Probability simulator') return <Probability />;
  if (name === 'Linear algebra') return <LinearAlgebra />;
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

const studios = [
  ['Geometry lab', 'Rotate, slice and unfold a glass cube.', 'geometry'],
  ['Function studio', 'Explore roots, shifts, intersections and asymptotes.', 'algebra_i'],
  [
    'Calculus observatory',
    'Zoom into a tangent, sum rectangles and follow a gradient.',
    'calculus',
  ],
  [
    'Linear algebra',
    'Transform the plane and find invariant directions.',
    'linear_algebra_with_computer_science_applications',
  ],
  [
    'Probability simulator',
    'Sample thousands of coins and explore conditional events.',
    'statistics_and_probability',
  ],
];

export function LabLibrary({ onCube }: { onCube: () => void }) {
  const [selected, setSelected] = useState('');
  if (selected)
    return (
      <div className="stack">
        <div className="row split">
          <h2 className="text-2xl font-bold">{selected}</h2>
          <Button className="text-action" onClick={() => setSelected('')}>
            <ArrowLeft /> All labs
          </Button>
        </div>
        <Lab name={selected} />
      </div>
    );
  return (
    <div className="lab-library">
      {studios.map(([name, description, slug]) => (
        <Button
          key={slug}
          className="list-row"
          onClick={() => (name === 'Geometry lab' ? onCube() : setSelected(name))}
        >
          <img alt="" src={import.meta.env.BASE_URL + 'images/' + slug + '.webp'} />
          <span>
            <strong>{name}</strong>
            <small>{description}</small>
          </span>
          <ChevronRight />
        </Button>
      ))}
    </div>
  );
}
