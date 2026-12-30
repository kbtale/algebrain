import { useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { readMistakes } from '../lib/journal';
import { MathBlock } from './MathBlock';

export function Journal({ retry }: { retry: (id: string) => void }) {
  const [entries] = useState(readMistakes);
  const [topic, setTopic] = useState('');
  const topics = [...new Set(entries.map((item) => item.topic))]
    .map((name) => ({
      name,
      count: entries.filter((e) => e.topic === name).length,
    }))
    .sort((a, b) => b.count - a.count);
  if (!entries.length)
    return <p>Missed questions will appear here with your answers and a strategy to try.</p>;
  return (
    <section className="stack">
      <h2 className="font-bold text-xl">Mistake journal</h2>
      <div className="row">
        <Button className="secondary" aria-pressed={!topic} onClick={() => setTopic('')}>
          All ({entries.length})
        </Button>
        {topics.map((t) => (
          <Button
            className="secondary"
            aria-pressed={topic === t.name}
            key={t.name}
            onClick={() => setTopic(t.name)}
          >
            {t.name} ({t.count})
          </Button>
        ))}
      </div>
      {entries
        .filter((e) => !topic || e.topic === topic)
        .map((item, i) => (
          <article className="division stack" key={i}>
            <div className="row split">
              <h3 className="font-bold">{item.topic}</h3>
              {item.sectionId && (
                <Button className="text-action" onClick={() => retry(item.sectionId!)}>
                  Revisit lesson
                </Button>
              )}
            </div>
            <p>{item.question}</p>
            {item.formula && <MathBlock expression={item.formula} display />}
            <p>
              Your answer <strong className="aero-rose-text">{item.submitted}</strong> · Correct
              answer <strong className="aero-emerald">{item.expected}</strong>
            </p>
            <p className="muted">{item.guidance}</p>
          </article>
        ))}
    </section>
  );
}
