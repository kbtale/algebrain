import { useMemo, useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { ChevronRight } from 'lucide-react';
import type { BranchItem } from '../data/branches';
import { CURRICULUM_BY_SLUG, type CurriculumTrack } from '../data/curriculum';
import { getBranchCompletionPercent, masteryLevelLabel, type MasteryState } from '../lib/mastery';
import { pluralize } from '../lib/format';

interface SkillTreeViewProps {
  mastery: MasteryState;
  branches: BranchItem[];
  onOpenBranch: (branch: BranchItem, id?: string) => void;
}

const TIER_META: Array<{ tier: 1 | 2 | 3 | 4; label: string; subtitle: string }> = [
  { tier: 1, label: 'Tier 1: Foundations', subtitle: 'Arithmetic structure and readiness' },
  { tier: 2, label: 'Tier 2: Core gateways', subtitle: 'Linear systems, quadratics, and proofs' },
  {
    tier: 3,
    label: 'Tier 3: Analytical bridges',
    subtitle: 'Logs, trig, pre-calculus, and CS math',
  },
  {
    tier: 4,
    label: 'Tier 4: Advanced',
    subtitle: 'Calculus, linear algebra, discrete math, game theory',
  },
];

const TRACKS: Array<'All' | CurriculumTrack> = [
  'All',
  'Traditional',
  'Integrated',
  'AP / Honors',
  'CS & Applied',
];

export function SkillTreeView({ mastery, branches, onOpenBranch }: SkillTreeViewProps) {
  const [selectedTrack, setSelectedTrack] = useState<'All' | CurriculumTrack>('All');
  const [focusedSlug, setFocusedSlug] = useState<string | null>('algebra_i');

  const branchBySlug = useMemo(() => new Map(branches.map((b) => [b.slug, b])), [branches]);

  const visibleBranches = useMemo(() => {
    if (selectedTrack === 'All') return branches;
    return branches.filter((b) => CURRICULUM_BY_SLUG[b.slug]?.track === selectedTrack);
  }, [branches, selectedTrack]);

  const focusedRelations = useMemo(() => {
    if (!focusedSlug) {
      return { prereqs: new Set<string>(), unlocks: new Set<string>() };
    }
    const prereqs = new Set<string>(CURRICULUM_BY_SLUG[focusedSlug]?.prerequisites ?? []);
    const unlocks = new Set<string>(
      branches
        .filter((b) => CURRICULUM_BY_SLUG[b.slug]?.prerequisites.includes(focusedSlug))
        .map((b) => b.slug),
    );
    return { prereqs, unlocks };
  }, [branches, focusedSlug]);

  const focusedBranch = focusedSlug ? (branchBySlug.get(focusedSlug) ?? null) : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-lg font-bold aero-ink">Knowledge atlas</h2>
          <div className="flex flex-wrap items-center gap-3 text-xs aero-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#0284c7]" aria-hidden="true" />
              Selected
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" aria-hidden="true" />
              Prerequisite
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-teal-600" aria-hidden="true" />
              Unlocks
            </span>
            {focusedBranch && (
              <span className="font-semibold aero-accent tabular-nums">
                {focusedBranch.name}:{' '}
                {pluralize(focusedRelations.prereqs.size, 'prerequisite', 'prerequisites')},{' '}
                {focusedRelations.unlocks.size} unlocked
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TRACKS.map((track) => (
            <Button
              key={track}
              onClick={() => {
                setSelectedTrack(track);
                setFocusedSlug(
                  branches.find(
                    (b) => track === 'All' || CURRICULUM_BY_SLUG[b.slug]?.track === track,
                  )?.slug ?? null,
                );
              }}
              className={`min-h-11 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                selectedTrack === track ? 'aero-btn-primary' : 'aero-btn-glass'
              }`}
            >
              {track}
            </Button>
          ))}
        </div>
      </div>

      {focusedBranch && (
        <section className="atlas">
          <div className="connections incoming">
            <BranchLines count={focusedRelations.prereqs.size} />
            {[...focusedRelations.prereqs].map((slug) => (
              <Button key={slug} className="secondary" onClick={() => setFocusedSlug(slug)}>
                {branchBySlug.get(slug)?.name}
              </Button>
            ))}
            {!focusedRelations.prereqs.size && <span>Start here</span>}
          </div>
          <div className="atlas-origin">
            <Button className="primary" onClick={() => onOpenBranch(focusedBranch)}>
              {focusedBranch.name} <ChevronRight />
            </Button>
            <strong>{getBranchCompletionPercent(mastery, focusedBranch.slug)}% progress</strong>
          </div>
          <div className="connections outgoing">
            <BranchLines count={focusedRelations.unlocks.size} />
            {[...focusedRelations.unlocks].map((slug) => (
              <Button key={slug} className="secondary" onClick={() => setFocusedSlug(slug)}>
                {branchBySlug.get(slug)?.name}
              </Button>
            ))}
            {!focusedRelations.unlocks.size && <span>End of this path</span>}
          </div>
          <div className="atlas-sections division">
            {CURRICULUM_BY_SLUG[focusedBranch.slug].chapters
              .flatMap((c) => c.sections)
              .map((lesson) => (
                <Button
                  key={lesson.id}
                  className="list-row"
                  onClick={() => onOpenBranch(focusedBranch, lesson.id)}
                >
                  <span>
                    {lesson.title}
                    <small>{masteryLevelLabel(mastery.sections[lesson.id]?.level ?? 0)}</small>
                  </span>
                  <ChevronRight size={17} />
                </Button>
              ))}
          </div>
        </section>
      )}
      <div className="space-y-4">
        {TIER_META.map(({ tier, label, subtitle }) => {
          const tierBranches = visibleBranches.filter(
            (b) => CURRICULUM_BY_SLUG[b.slug]?.tier === tier,
          );
          if (tierBranches.length === 0) return null;

          return (
            <section key={tier} className="aero-pane rounded-2xl p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b aero-divider pb-2.5">
                <h3 className="text-sm font-bold aero-ink">{label}</h3>
                <p className="text-xs aero-muted">{subtitle}</p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {tierBranches.map((branch) => {
                  const curriculum = CURRICULUM_BY_SLUG[branch.slug];
                  const isFocused = focusedSlug === branch.slug;
                  const isPrereq = focusedRelations.prereqs.has(branch.slug);
                  const isUnlocked = focusedRelations.unlocks.has(branch.slug);
                  const chapterCount = curriculum?.chapters.length ?? 0;
                  const sectionCount =
                    curriculum?.chapters.reduce((sum, ch) => sum + ch.sections.length, 0) ?? 0;

                  let surfaceClass = 'aero-surface border aero-row-btn';
                  let relationLabel: string | null = null;
                  let relationClass = '';

                  if (isFocused) {
                    surfaceClass = 'aero-tinted border ring-2 ring-[#0284c7]/45';
                    relationLabel = 'Selected';
                    relationClass = 'aero-accent';
                  } else if (isPrereq) {
                    surfaceClass = 'aero-callout-amber border ring-2 ring-amber-500/40';
                    relationLabel = 'Prerequisite';
                    relationClass = 'aero-amber-text';
                  } else if (isUnlocked) {
                    surfaceClass = 'aero-callout-emerald border ring-2 ring-teal-500/40';
                    relationLabel = 'Unlocks';
                    relationClass = 'aero-emerald';
                  }

                  return (
                    <button
                      key={branch.slug}
                      type="button"
                      onClick={() => {
                        setFocusedSlug(branch.slug);
                        document.querySelector('.atlas')?.scrollIntoView({ block: 'start' });
                      }}
                      className={`flex min-h-20 min-w-0 flex-col justify-between rounded-xl p-3.5 text-left transition-[border-color,background-color,box-shadow] duration-150 cursor-pointer ${surfaceClass}`}
                    >
                      <div className="flex w-full items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[11px] font-medium aero-muted">
                            {relationLabel ? (
                              <span className={`font-semibold ${relationClass}`}>
                                {relationLabel}
                              </span>
                            ) : (
                              (curriculum?.track ?? 'Core')
                            )}
                          </div>
                          <div className="mt-0.5 text-sm font-bold aero-ink">{branch.name}</div>
                        </div>
                        <ChevronRight
                          className="mt-1 h-4 w-4 shrink-0 aero-muted"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="mt-2 text-xs aero-muted tabular-nums">
                        {pluralize(chapterCount, 'chapter', 'chapters')},{' '}
                        {pluralize(sectionCount, 'lesson', 'lessons')} ·{' '}
                        {getBranchCompletionPercent(mastery, branch.slug)}%
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function BranchLines({ count }: { count: number }) {
  return (
    <svg aria-hidden="true" className="branch-lines" viewBox="0 0 100 100" preserveAspectRatio="none">
      {Array.from({ length: Math.max(count, 1) }, (_, i) => {
        const y = (100 * (i + 0.5)) / Math.max(count, 1);
        return (
          <path
            key={i}
            d={'M0 50 C52 50 48 ' + y + ' 100 ' + y}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
    </svg>
  );
}
