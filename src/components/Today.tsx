import { ArrowRight, ChevronRight, Gauge, GraduationCap } from 'lucide-react';
import { Button } from '@ui-sdk/react/button';
import { getAllSectionsIndex } from '../data/curriculum';
import type { BranchItem } from '../data/branches';
import {
  getDueReviewSections,
  getMasterySummary,
  masteryLevelLabel,
  type MasteryState,
} from '../lib/mastery';
import { MathBlock } from './MathBlock';

const lessons = getAllSectionsIndex();
const resumeKey = 'algebrain:last-lesson';

export function getResume() {
  try {
    const id = localStorage.getItem(resumeKey);
    return lessons.find((l) => l.sectionId === id);
  } catch {
    return undefined;
  }
}

export function rememberLesson(branchSlug: string, sectionId: string | null) {
  const lesson =
    lessons.find((l) => l.branchSlug === branchSlug && l.sectionId === sectionId) ??
    lessons.find((l) => l.branchSlug === branchSlug);
  try {
    if (lesson) localStorage.setItem(resumeKey, lesson.sectionId);
  } catch {
    return;
  }
}

interface TodayProps {
  mastery: MasteryState;
  summary: ReturnType<typeof getMasterySummary>;
  branches: BranchItem[];
  onOpen: (branch: BranchItem, id?: string) => void;
  onPlacement: () => void;
  onPractice: () => void;
  onMental: () => void;
}

export function Today({
  mastery,
  summary,
  branches,
  onOpen,
  onPlacement,
  onMental,
  onPractice,
}: TodayProps) {
  const resume = getResume() ?? lessons.find((l) => l.sectionId === 'geo-1-2')!;
  const due = getDueReviewSections(mastery);
  const pool = [
    ...due,
    ...lessons.filter((l) => mastery.sections[l.sectionId]?.level === 1),
    ...lessons.filter((l) => l.branchSlug === resume.branchSlug),
    ...lessons,
  ];
  const next = pool
    .filter(
      (l, i) =>
        l.sectionId !== resume.sectionId &&
        (mastery.sections[l.sectionId]?.level ?? 0) < 3 &&
        pool.findIndex((p) => p.sectionId === l.sectionId) === i,
    )
    .slice(0, 3);
  const open = (lesson: typeof resume) => {
    const branch = branches.find((b) => b.slug === lesson.branchSlug);
    if (branch) onOpen(branch, lesson.sectionId);
  };
  const level = mastery.sections[resume.sectionId]?.level ?? 0;
  return (
    <div className="stack">
      <div className="row split">
        <h1>Today</h1>
        <span className="muted">
          {summary.totalXp} XP · {summary.masteredSections} of {summary.totalSections} proficient or
          better
        </span>
      </div>
      <section className="resume">
        <div className="stack">
          <strong>
            {resume.branchName} / {masteryLevelLabel(level)}
          </strong>
          <h2>{resume.title}</h2>
          <div>
            <Button className="primary" onClick={() => open(resume)}>
              Continue lesson <ArrowRight />
            </Button>
          </div>
        </div>
        <MathBlock
          display
          expression={resume.formula}
          className={resume.formula.length > 32 ? 'wide-formula' : ''}
        />
      </section>
      <div className="pair">
        <section>
          <h2 className="text-xl font-bold">Your daily journey</h2>
          {next.map((l) => (
            <Button key={l.sectionId} className="list-row" onClick={() => open(l)}>
              <img src={branches.find((b) => b.slug === l.branchSlug)?.imageUrl} alt="" />
              <span>
                <strong>{l.title}</strong>
                <small>
                  {l.branchName} · {mastery.sections[l.sectionId] ? 'Revisit' : 'Discover'}
                </small>
              </span>
              <ChevronRight />
            </Button>
          ))}
          {!next.length && <p>All lessons are proficient. Try a mock exam to stay sharp.</p>}
        </section>
        <section>
          <h2 className="text-xl font-bold">Review queue · {due.length}</h2>
          {due.length === 0 && (
            <p className="muted py-4">
              No reviews due. Your next review appears here after practice.
            </p>
          )}
          {due.map((l) => (
            <Button key={l.sectionId} className="list-row" onClick={() => open(l)}>
              {l.title}
              <ChevronRight />
            </Button>
          ))}
          <Button className="list-row" onClick={onMental}>
            <Gauge /> Mental math <ChevronRight />
          </Button>
          <Button className="list-row" onClick={onPractice}>
            <GraduationCap /> Practice and exams <ChevronRight />
          </Button>
          <Button className="text-action mt-3" onClick={onPlacement}>
            Take a placement check
          </Button>
        </section>
      </div>
    </div>
  );
}
