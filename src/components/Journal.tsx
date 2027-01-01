import { useMemo, useState } from 'react';
import type { Mistake } from '../lib/journal';
import { MathBlock } from './MathBlock';
import { ActionButton } from './ui/ActionButton';
import { FilterChips } from './ui/FilterChips';
import { Surface } from './ui/Surface';

interface JournalProps {
  entries: Mistake[];
  retry: (sectionId: string) => void;
  onClear: () => void;
}

export function Journal({ entries, retry, onClear }: JournalProps) {
  const [topic, setTopic] = useState<string>('all');

  const topicOptions = useMemo(() => {
    const names = [...new Set(entries.map((item) => item.topic))];
    const sorted = names
      .map((name) => ({
        value: name,
        count: entries.filter((e) => e.topic === name).length,
      }))
      .sort((a, b) => b.count - a.count);
    return [
      { value: 'all', label: `All (${entries.length})` },
      ...sorted.map((item) => ({ value: item.value, label: `${item.value} (${item.count})` })),
    ];
  }, [entries]);

  const visibleEntries =
    topic === 'all' ? entries : entries.filter((e) => e.topic === topic);

  return (
    <section className="space-y-4" aria-labelledby="mistake-journal-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="mistake-journal-heading" className="text-base font-bold ds-ink tabular-nums">
          Mistake journal ({entries.length})
        </h2>
        <ActionButton variant="ghost" size="sm" onClick={onClear}>
          Clear log
        </ActionButton>
      </div>

      {topicOptions.length > 2 && (
        <FilterChips
          ariaLabel="Filter mistakes by topic"
          options={topicOptions}
          value={topic}
          onChange={setTopic}
        />
      )}

      <div className="space-y-3">
        {visibleEntries.map((item, idx) => (
          <Surface key={`${item.topic}-${idx}`} variant="card" className="space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold ds-ink">{item.topic}</h3>
              {item.sectionId && (
                <ActionButton
                  variant="secondary"
                  size="sm"
                  onClick={() => retry(item.sectionId!)}
                >
                  Practice lesson
                </ActionButton>
              )}
            </div>
            <p className="text-sm ds-ink">{item.question}</p>
            {item.formula && (
              <Surface variant="formula" className="py-2.5">
                <MathBlock expression={item.formula} display className="text-sm" />
              </Surface>
            )}
            <p className="text-xs font-semibold ds-muted">
              Your answer <strong className="ds-danger">{item.submitted}</strong> · Expected{' '}
              <strong className="ds-success">{item.expected}</strong>
            </p>
            <p className="text-xs leading-relaxed ds-muted">{item.guidance}</p>
          </Surface>
        ))}
      </div>
    </section>
  );
}
