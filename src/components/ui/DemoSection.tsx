import { Code2 } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { CodeDialog } from './CodeDialog';

interface DemoSectionProps {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  tags: string[];
  code: string;
  codeTitle: string;
  children: ReactNode;
  wide?: boolean;
}

export function DemoSection({
  id,
  index,
  eyebrow,
  title,
  description,
  tags,
  code,
  codeTitle,
  children,
  wide = false,
}: DemoSectionProps) {
  const [showCode, setShowCode] = useState(false);

  return (
    <section className={`demo-section ${wide ? 'demo-section-wide' : ''}`} id={id}>
      <div className="section-heading">
        <div className="section-heading-index"><span>{index}</span><span>{eyebrow}</span></div>
        <div className="section-heading-copy">
          <h2>{title}</h2>
          <p>{description}</p>
          <div className="section-meta">
            <ul className="tag-list" aria-label="Technologies">
              {tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
            <button className="source-button" type="button" onClick={() => setShowCode(true)}>
              <Code2 size={16} /><span>View source</span>
            </button>
          </div>
        </div>
      </div>
      {children}
      <CodeDialog open={showCode} title={codeTitle} code={code} onClose={() => setShowCode(false)} />
    </section>
  );
}
