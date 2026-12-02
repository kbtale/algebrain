import { useMemo, useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { ArrowRight, GitBranch, Layers } from 'lucide-react';
import type { BranchItem } from '../data/branches';
import {
  CURRICULUM_BY_SLUG,
  type CurriculumTrack,
} from '../data/curriculum';

interface SkillTreeViewProps {
  branches: BranchItem[];
  onOpenBranch: (branch: BranchItem) => void;
}

const TIER_META: Array<{ tier: 1 | 2 | 3 | 4; label: string; subtitle: string }> = [
  { tier: 1, label: 'Tier 1: Foundations', subtitle: 'Arithmetic structure, number sense, and readiness' },
  { tier: 2, label: 'Tier 2: Core Gateways', subtitle: 'Linear systems, quadratics, proofs, and applied ratios' },
  { tier: 3, label: 'Tier 3: Analytical Bridges', subtitle: 'Logarithms, unit circle trig, pre-calculus, CS math, and finance' },
  { tier: 4, label: 'Tier 4: Advanced & University', subtitle: 'Calculus, multivariable, linear algebra, discrete math, and game theory' },
];

const TRACKS: Array<'All' | CurriculumTrack> = [
  'All',
  'Traditional',
  'Integrated',
  'AP / Honors',
  'CS & Applied',
];

export function SkillTreeView({ branches, onOpenBranch }: SkillTreeViewProps) {
  const [selectedTrack, setSelectedTrack] = useState<'All' | CurriculumTrack>('All');
  const [focusedSlug, setFocusedSlug] = useState<string | null>(null);

  const branchBySlug = useMemo(
    () => new Map(branches.map((b) => [b.slug, b])),
    [branches],
  );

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

  const focusedBranch = focusedSlug ? branchBySlug.get(focusedSlug) ?? null : null;

  return (
    <div className="space-y-5">
      <div className="aero-pane rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#0369a1] uppercase">
              <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
              Interactive Prerequisite Map
            </div>
            <h3 className="mt-1 text-lg font-bold text-[#0b1f33]">
              See how every branch connects from Foundations to University Math
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {TRACKS.map((track) => (
              <Button
                key={track}
                onClick={() => setSelectedTrack(track)}
                className={`min-h-9 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  selectedTrack === track ? 'aero-btn-primary' : 'aero-btn-glass'
                }`}
              >
                {track}
              </Button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-sky-900/10 bg-sky-50/75 px-3.5 py-2.5 text-xs text-[#2d4a66]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#0b1f33]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0284c7]" />
            Selected branch
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-[#0b1f33]">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            Prerequisites
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-[#0b1f33]">
            <span className="h-2.5 w-2.5 rounded-full bg-teal-600" />
            Unlocks next
          </span>
          {focusedBranch && (
            <span className="ml-auto font-semibold text-[#0369a1]">
              Inspecting: {focusedBranch.name} ({focusedRelations.prereqs.size} prereqs,{' '}
              {focusedRelations.unlocks.size} unlocked)
            </span>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {TIER_META.map(({ tier, label, subtitle }) => {
          const tierBranches = visibleBranches.filter(
            (b) => CURRICULUM_BY_SLUG[b.slug]?.tier === tier,
          );
          if (tierBranches.length === 0) return null;

          return (
            <section key={tier} className="aero-pane rounded-2xl p-5">
              <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2 border-b border-sky-900/10 pb-2.5">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[#0369a1]" aria-hidden="true" />
                  <h4 className="text-sm font-bold text-[#0b1f33]">{label}</h4>
                </div>
                <p className="text-xs text-[#2d4a66]">{subtitle}</p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {tierBranches.map((branch) => {
                  const curriculum = CURRICULUM_BY_SLUG[branch.slug];
                  const isFocused = focusedSlug === branch.slug;
                  const isPrereq = focusedRelations.prereqs.has(branch.slug);
                  const isUnlocked = focusedRelations.unlocks.has(branch.slug);

                  let ringClass = 'border-sky-900/15 bg-white/88';
                  let badgeText: string | null = null;
                  let badgeClass = '';

                  if (isFocused) {
                    ringClass = 'border-[#0284c7] bg-sky-50/95 ring-2 ring-[#0284c7]/35';
                    badgeText = 'Focused';
                    badgeClass = 'bg-[#0284c7] text-white';
                  } else if (isPrereq) {
                    ringClass = 'border-amber-500 bg-amber-50/95 ring-2 ring-amber-400/35';
                    badgeText = 'Prerequisite';
                    badgeClass = 'bg-amber-600 text-white';
                  } else if (isUnlocked) {
                    ringClass = 'border-teal-600 bg-teal-50/95 ring-2 ring-teal-500/35';
                    badgeText = 'Unlocks Next';
                    badgeClass = 'bg-teal-700 text-white';
                  }

                  return (
                    <button
                      key={branch.slug}
                      type="button"
                      onMouseEnter={() => setFocusedSlug(branch.slug)}
                      onFocus={() => setFocusedSlug(branch.slug)}
                      onClick={() => onOpenBranch(branch)}
                      className={`group flex min-w-0 flex-col justify-between rounded-xl border p-3.5 text-left transition-all cursor-pointer hover:shadow-md ${ringClass}`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-md bg-sky-900/8 px-2 py-0.5 text-[11px] font-semibold text-[#2d4a66]">
                            {curriculum?.track ?? 'Core'}
                          </span>
                          {badgeText ? (
                            <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${badgeClass}`}>
                              {badgeText}
                            </span>
                          ) : (
                            <ArrowRight
                              className="h-3.5 w-3.5 text-[#0369a1] opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <div className="mt-2 text-sm font-bold text-[#0b1f33] group-hover:text-[#0369a1]">
                          {branch.name}
                        </div>
                      </div>
                      <div className="mt-2.5 text-[11px] font-medium text-[#2d4a66]">
                        {curriculum?.chapters.length ?? 0} chapters,{' '}
                        {curriculum?.chapters.reduce((sum, ch) => sum + ch.sections.length, 0) ?? 0} sections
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
