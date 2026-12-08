import { Minus, Plus } from 'lucide-react';

export function FaqAccordionItem({ item, expanded, onToggle }) {
  const questionId = `faq-question-${item.id}`;
  const answerId = `faq-answer-${item.id}`;

  return (
    <article className={`faq-item${expanded ? ' is-expanded' : ''}`}>
      <h3 className="faq-item-heading">
        <button
          className="faq-question"
          id={questionId}
          type="button"
          aria-expanded={expanded}
          aria-controls={answerId}
          onClick={onToggle}
        >
          <span>{item.question}</span>
          <span className="faq-toggle-icon" aria-hidden="true">
            {expanded ? (
              <Minus size={16} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
            )}
          </span>
        </button>
      </h3>
      <div
        className="faq-answer"
        id={answerId}
        role="region"
        aria-labelledby={questionId}
        hidden={!expanded}
      >
        <p>{item.answer}</p>
      </div>
    </article>
  );
}
