/**
 * LessonSection component
 * Standard section wrapper for lesson content with proper heading hierarchy
 */
export default function LessonSection({
  id,
  title,
  level = 2,
  children,
  className = '',
}) {
  const HeadingTag = `h${level}`;

  return (
    <section id={id} tabIndex={id ? -1 : undefined} className={`lesson-section ${className}`}>
      <HeadingTag className="lesson-section-title">{title}</HeadingTag>
      <div className="lesson-section-content">
        {children}
      </div>
    </section>
  );
}

/**
 * Inline explanation block
 */
export function ExplanationBlock({ children, title, className = '' }) {
  return (
    <div className={`explanation-block ${className}`}>
      {title && <h5 className="explanation-block-title">{title}</h5>}
      <div className="explanation-block-content">{children}</div>
    </div>
  );
}

/**
 * Key concept highlight
 */
export function KeyConcept({ children, title = 'Key Concept', className = '' }) {
  return (
    <div className={`key-concept ${className}`}>
      <div className="key-concept-icon" aria-hidden="true">💡</div>
      <div className="key-concept-content">
        {title && <h5 className="key-concept-title">{title}</h5>}
        <div className="key-concept-body">{children}</div>
      </div>
    </div>
  );
}

/**
 * Definition block
 */
export function DefinitionBlock({ term, definition, className = '' }) {
  return (
    <dl className={`definition-block ${className}`}>
      <dt>{term}</dt>
      <dd>{definition}</dd>
    </dl>
  );
}

/**
 * Rules list
 */
export function RulesList({ rules, title = 'Rules', className = '' }) {
  if (!rules || rules.length === 0) return null;

  return (
    <div className={`rules-list ${className}`}>
      {title && <h5 className="rules-list-title">{title}</h5>}
      <ol className="rules-items">
        {rules.map((rule, idx) => (
          <li key={idx}>{rule}</li>
        ))}
      </ol>
    </div>
  );
}