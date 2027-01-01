import { useMemo, useState } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import type { BranchItem } from '../data/branches';
import { CURRICULUM_BY_SLUG, type CurriculumTrack } from '../data/curriculum';
import { pluralize } from '../lib/format';
import { getBranchCompletionPercent, masteryLevelLabel, type MasteryState } from '../lib/mastery';
import { ActionButton } from './ui/ActionButton';
import { ActionRow } from './ui/ActionRow';
import { FilterChips } from './ui/FilterChips';
import { Surface } from './ui/Surface';

interface SkillTreeViewProps {
  mastery: MasteryState;
  branches: BranchItem[];
  onOpenBranch: (branch: BranchItem, sectionId?: string) => void;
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

const TRACK_OPTIONS: Array<{ value: 'All' | CurriculumTrack; label: string }> = [
  { value: 'All', label: 'All tracks' },
  { value: 'Traditional', label: 'Traditional' },
  { value: 'Integrated', label: 'Integrated' },
  { value: 'AP / Honors', label: 'AP / Honors' },
  { value: 'CS & Applied', label: 'CS & Applied' },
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold ds-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0058d6]" aria-hidden="true" />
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
        </div>

        <FilterChips
          ariaLabel="Filter skill map by track"
          options={TRACK_OPTIONS}
          value={selectedTrack}
          onChange={(track) => {
            setSelectedTrack(track);
            setFocusedSlug(
              branches.find(
                (b) => track === 'All' || CURRICULUM_BY_SLUG[b.slug]?.track === track,
              )?.slug ?? null,
            );
          }}
        />
      </div>

      {focusedBranch && (
        <section className="space-y-4">
          <div className="ds-atlas">
            <div className="ds-atlas-col">
              <div className="text-xs font-bold ds-warning">Prerequisites</div>
              {[...focusedRelations.prereqs].map((slug) => (
                <ActionButton
                  key={slug}
                  variant="secondary"
                  size="sm"
                  onClick={() => setFocusedSlug(slug)}
                >
                  {branchBySlug.get(slug)?.name}
                </ActionButton>
              ))}
              {focusedRelations.prereqs.size === 0 && (
                <span className="text-xs font-semibold ds-muted">Entry point</span>
              )}
            </div>

            <Surface variant="card" className="space-y-3 p-5 text-center">
              <div className="text-lg font-extrabold ds-ink">{focusedBranch.name}</div>
              <div className="text-xs font-semibold ds-muted tabular-nums">
                {getBranchCompletionPercent(mastery, focusedBranch.slug)}% progress
              </div>
              <ActionButton variant="primary" onClick={() => onOpenBranch(focusedBranch)}>
                Open course
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ActionButton>
            </Surface>

            <div className="ds-atlas-col">
              <div className="text-xs font-bold ds-success">Unlocks</div>
              {[...focusedRelations.unlocks].map((slug) => (
                <ActionButton
                  key={slug}
                  variant="secondary"
                  size="sm"
                  onClick={() => setFocusedSlug(slug)}
                >
                  {branchBySlug.get(slug)?.name}
                </ActionButton>
              ))}
              {focusedRelations.unlocks.size === 0 && (
                <span className="text-xs font-semibold ds-muted">Capstone branch</span>
              )}
            </div>
          </div>

          <Surface variant="card" className="grid divide-y ds-divider p-2 sm:grid-cols-2 sm:divide-y-0">
            {CURRICULUM_BY_SLUG[focusedBranch.slug]?.chapters
              .flatMap((c) => c.sections)
              .map((lesson) => (
                <ActionRow
                  key={lesson.id}
                  title={lesson.title}
                  subtitle={masteryLevelLabel(mastery.sections[lesson.id]?.level ?? 0)}
                  onClick={() => onOpenBranch(focusedBranch, lesson.id)}
                />
              ))}
          </Surface>
        </section>
      )}

      <div className="space-y-5">
        {TIER_META.map(({ tier, label, subtitle }) => {
          const tierBranches = visibleBranches.filter(
            (b) => CURRICULUM_BY_SLUG[b.slug]?.tier === tier,
          );
          if (tierBranches.length === 0) return null;

          return (
            <Surface key={tier} variant="subtle" className="p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b ds-divider pb-2.5">
                <h2 className="text-sm font-bold ds-ink">{label}</h2>
                <p className="text-xs ds-muted">{subtitle}</p>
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

                  let surfaceClass = 'ds-card';
                  let relationLabel: string | null = null;
                  let relationClass = '';

                  if (isFocused) {
                    surfaceClass = 'ds-tinted ring-2 ring-[#0058d6]/45';
                    relationLabel = 'Selected';
                    relationClass = 'ds-accent';
                  } else if (isPrereq) {
                    surfaceClass = 'ds-callout-warning ring-2 ring-amber-500/40';
                    relationLabel = 'Prerequisite';
                    relationClass = 'ds-warning';
                  } else if (isUnlocked) {
                    surfaceClass = 'ds-callout-success ring-2 ring-teal-500/40';
                    relationLabel = 'Unlocks';
                    relationClass = 'ds-success';
                  }

                  return (
                    <button
                      key={branch.slug}
                      type="button"
                      onClick={() => {
                        setFocusedSlug(branch.slug);
                        document.querySelector('.ds-atlas')?.scrollIntoView?.({ block: 'nearest' });
                      }}
                      className={`ds-card-interactive flex min-h-20 min-w-0 flex-col justify-between rounded-xl p-3.5 text-left ${surfaceClass}`}
                    >
                      <div className="flex w-full items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold ds-muted">
                            {relationLabel ? (
                              <span className={`font-bold ${relationClass}`}>{relationLabel}</span>
                            ) : (
                              (curriculum?.track ?? 'Core')
                            )}
                          </div>
                          <div className="mt-0.5 text-sm font-bold ds-ink">{branch.name}</div>
                        </div>
                        <ChevronRight className="mt-1 h-4 w-4 shrink-0 ds-muted" aria-hidden="true" />
                      </div>
                      <div className="mt-2 text-xs ds-muted tabular-nums">
                        {pluralize(chapterCount, 'chapter', 'chapters')} ·{' '}
                        {pluralize(sectionCount, 'lesson', 'lessons')} ·{' '}
                        {getBranchCompletionPercent(mastery, branch.slug)}%
                      </div>
                    </button>
                  );
                })}
              </div>
            </Surface>
          );
        })}
      </div>
    </div>
  );
}
