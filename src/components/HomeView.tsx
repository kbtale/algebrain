import { ArrowRight } from 'lucide-react';
import { getAllSectionsIndex, CURRICULUM_BY_SLUG } from '../data/curriculum';
import type { BranchItem } from '../data/branches';
import {
  getBranchCompletionPercent,
  getDueReviewSections,
  getMasterySummary,
  masteryLevelLabel,
  type MasteryState,
} from '../lib/mastery';
import { readMistakes } from '../lib/journal';
import { formatNumber, pluralize } from '../lib/format';
import { MathBlock } from './MathBlock';
import { ActionButton } from './ui/ActionButton';
import { ActionRow } from './ui/ActionRow';
import { EmptyState } from './ui/EmptyState';
import { PageHeader } from './ui/PageHeader';
import { Surface } from './ui/Surface';

const lessons = getAllSectionsIndex();
const RESUME_KEY = 'algebrain:last-lesson';

export function getResume() {
  try {
    const id = localStorage.getItem(RESUME_KEY);
    return id ? lessons.find((l) => l.sectionId === id) : undefined;
  } catch {
    return undefined;
  }
}

export function rememberLesson(branchSlug: string, sectionId: string | null) {
  const lesson =
    lessons.find((l) => l.branchSlug === branchSlug && l.sectionId === sectionId) ??
    lessons.find((l) => l.branchSlug === branchSlug);
  try {
    if (lesson) localStorage.setItem(RESUME_KEY, lesson.sectionId);
  } catch {
    return;
  }
}

const STARTER_TRACKS = [
  {
    label: 'Foundations',
    slug: 'fundamentals_of_math',
    formula: 'a(b + c) = ab + ac',
  },
  {
    label: 'Algebra & Geometry',
    slug: 'algebra_i',
    formula: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
  },
  {
    label: 'Calculus',
    slug: 'calculus',
    formula: '\\frac{d}{dx}x^n = nx^{n-1}',
  },
  {
    label: 'Linear Algebra & Stats',
    slug: 'linear_algebra_with_computer_science_applications',
    formula: 'A\\vec{v} = \\lambda\\vec{v}',
  },
] as const;

interface HomeViewProps {
  mastery: MasteryState;
  summary: ReturnType<typeof getMasterySummary>;
  branches: BranchItem[];
  onOpen: (branch: BranchItem, sectionId?: string, initialMode?: 'learn' | 'practice' | 'lab') => void;
  onPlacement: () => void;
  onOpenMentalSprint: () => void;
  onOpenReview: () => void;
}

export function HomeView({
  mastery,
  summary,
  branches,
  onOpen,
  onPlacement,
  onOpenMentalSprint,
  onOpenReview,
}: HomeViewProps) {
  const savedResume = getResume();
  const isReturning = Boolean(savedResume) || summary.practicedSections > 0;
  const activeLesson =
    savedResume ??
    lessons.find((l) => mastery.sections[l.sectionId]?.level !== undefined) ??
    lessons[0];

  const due = getDueReviewSections(mastery);
  const mistakesCount = readMistakes().length;

  const activeBranch = branches.find((b) => b.slug === activeLesson.branchSlug);
  const activeCurriculum = CURRICULUM_BY_SLUG[activeLesson.branchSlug];
  const activeChapterIdx = activeCurriculum
    ? Math.max(
        0,
        activeCurriculum.chapters.findIndex((ch) =>
          ch.sections.some((sec) => sec.id === activeLesson.sectionId),
        ),
      )
    : 0;
  const branchPercent = getBranchCompletionPercent(mastery, activeLesson.branchSlug);
  const activeLevel = mastery.sections[activeLesson.sectionId]?.level ?? 0;

  const upNextPool = isReturning
    ? [
        ...lessons.filter((l) => l.branchSlug === activeLesson.branchSlug),
        ...lessons.filter((l) => mastery.sections[l.sectionId]?.level === 1),
        ...lessons,
      ]
    : [
        lessons.find((l) => l.sectionId === 'geo-1-2'),
        lessons.find((l) => l.sectionId === 'alg1-1-1'),
        lessons.find((l) => l.sectionId === 'fom-1-1'),
      ].filter((item): item is NonNullable<typeof item> => Boolean(item));

  const upNext = upNextPool
    .filter(
      (l, i) =>
        (!isReturning || l.sectionId !== activeLesson.sectionId) &&
        (mastery.sections[l.sectionId]?.level ?? 0) < 3 &&
        upNextPool.findIndex((p) => p.sectionId === l.sectionId) === i,
    )
    .slice(0, 3);

  function openLesson(lesson: (typeof lessons)[number], initialMode?: 'learn' | 'practice' | 'lab') {
    const branch = branches.find((b) => b.slug === lesson.branchSlug);
    if (branch) onOpen(branch, lesson.sectionId, initialMode);
  }

  function openCubeDemo() {
    const geo = branches.find((b) => b.slug === 'geometry');
    if (geo) onOpen(geo, 'geo-1-2', 'lab');
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Home"
        meta={`${formatNumber(summary.masteredSections)} of ${formatNumber(summary.totalSections)} proficient · ${formatNumber(summary.totalXp)} XP`}
      />

      {isReturning ? (
        <section className="ds-resume-hero" aria-label="Continue learning">
          <div className="min-w-0 space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-bold ds-accent tabular-nums">
                {activeLesson.branchName} · Chapter {activeChapterIdx + 1} ·{' '}
                {masteryLevelLabel(activeLevel)}
              </p>
              <h2 className="ds-resume-title">{activeLesson.title}</h2>
            </div>

            {activeBranch && (
              <div className="max-w-sm space-y-1.5">
                <div className="flex items-baseline justify-between gap-3 text-xs font-semibold ds-muted tabular-nums">
                  <span className="truncate">{activeBranch.name}</span>
                  <span className="shrink-0 whitespace-nowrap">{branchPercent}%</span>
                </div>
                <div className="ds-track">
                  <div className="ds-track-fill" style={{ width: `${branchPercent}%` }} />
                </div>
              </div>
            )}

            <div>
              <ActionButton variant="primary" onClick={() => openLesson(activeLesson)}>
                Continue lesson
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ActionButton>
            </div>
          </div>

          <div className="min-w-0 py-2 text-center">
            <MathBlock
              display
              expression={activeLesson.formula}
              className="ds-resume-formula"
            />
          </div>
        </section>
      ) : (
        <Surface variant="card" className="space-y-6 p-6 sm:p-8">
          <h2 className="text-xl font-extrabold ds-ink">Choose where to begin</h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STARTER_TRACKS.map((track) => {
              const branch = branches.find((b) => b.slug === track.slug);
              if (!branch) return null;
              return (
                <button
                  key={track.slug}
                  type="button"
                  onClick={() => onOpen(branch)}
                  className="ds-subtle ds-card-interactive flex min-h-36 flex-col justify-between gap-4 p-4 text-left"
                >
                  <span className="text-base font-bold ds-ink">{track.label}</span>
                  <span className="ds-formula-box block w-full py-2.5 text-center text-sm">
                    <MathBlock expression={track.formula} />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t ds-divider pt-5">
            <ActionButton variant="primary" onClick={onPlacement}>
              Find my level
            </ActionButton>
            <ActionButton variant="secondary" onClick={openCubeDemo}>
              Try interactive cube lesson
            </ActionButton>
          </div>
        </Surface>
      )}

      <div className="grid min-w-0 gap-8 lg:grid-cols-2 lg:items-start">
        <section className="min-w-0 space-y-3" aria-labelledby="home-up-next">
          <h2 id="home-up-next" className="text-lg font-bold ds-ink">
            Up next
          </h2>
          {upNext.length > 0 ? (
            <div className="divide-y ds-divider">
              {upNext.map((lesson) => (
                <ActionRow
                  key={lesson.sectionId}
                  thumbnail={branches.find((b) => b.slug === lesson.branchSlug)?.imageUrl}
                  title={lesson.title}
                  subtitle={lesson.branchName}
                  onClick={() =>
                    openLesson(lesson, lesson.sectionId === 'geo-1-2' && !isReturning ? 'lab' : 'learn')
                  }
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="All lessons proficient"
              detail="Revisit any course or test retention with a mock exam."
            />
          )}
        </section>

        <section className="min-w-0 space-y-3" aria-labelledby="home-needs-review">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="home-needs-review" className="text-lg font-bold ds-ink">
              Needs review
            </h2>
            {(due.length > 0 || mistakesCount > 0) && (
              <ActionButton variant="ghost" size="sm" onClick={onOpenReview}>
                Open Review
              </ActionButton>
            )}
          </div>

          {due.length > 0 || mistakesCount > 0 ? (
            <div className="divide-y ds-divider">
              {due.slice(0, 3).map((item) => (
                <ActionRow
                  key={item.sectionId}
                  title={item.title}
                  subtitle={item.branchName}
                  badge={
                    <span className="ds-nav-badge">
                      {item.record.intervalDays}d
                    </span>
                  }
                  onClick={() => openLesson(item)}
                />
              ))}
              {mistakesCount > 0 && (
                <ActionRow
                  title={pluralize(mistakesCount, 'logged mistake', 'logged mistakes')}
                  subtitle="Mistake journal"
                  onClick={onOpenReview}
                />
              )}
            </div>
          ) : (
            <EmptyState
              title="All caught up"
              detail="Missed problems and spaced reviews appear here after practice."
              action={
                <ActionButton variant="secondary" onClick={onOpenMentalSprint}>
                  Start 60s mental sprint
                </ActionButton>
              }
            />
          )}
        </section>
      </div>
    </div>
  );
}
