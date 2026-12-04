/**
 * Callout components for educational content
 * Info, Warning, Common Mistakes, Best Practices, etc.
 */

import { highlightC } from '../../utils/syntaxHighlight';
import TokenTooltip from './TokenTooltip';

export function InfoCallout({ children, title = 'Note', className = '' }) {
  return (
    <div className={`callout callout-info ${className}`} role="note">
      <div className="callout-icon" aria-hidden="true">ℹ️</div>
      <div className="callout-content">
        {title && <h5 className="callout-title">{title}</h5>}
        <div className="callout-body">{children}</div>
      </div>
    </div>
  );
}

export function WarningCallout({ children, title = 'Warning', className = '' }) {
  return (
    <div className={`callout callout-warning ${className}`} role="alert">
      <div className="callout-icon" aria-hidden="true">⚠️</div>
      <div className="callout-content">
        {title && <h5 className="callout-title">{title}</h5>}
        <div className="callout-body">{children}</div>
      </div>
    </div>
  );
}

export function CommonMistakesCallout({ children, title = 'Common Mistakes', className = '' }) {
  return (
    <div className={`callout callout-mistakes ${className}`} role="note">
      <div className="callout-icon" aria-hidden="true">🚫</div>
      <div className="callout-content">
        {title && <h5 className="callout-title">{title}</h5>}
        <div className="callout-body">{children}</div>
      </div>
    </div>
  );
}

export function BestPracticesCallout({ children, title = 'Best Practices', className = '' }) {
  return (
    <div className={`callout callout-best-practices ${className}`} role="note">
      <div className="callout-icon" aria-hidden="true">✅</div>
      <div className="callout-content">
        {title && <h5 className="callout-title">{title}</h5>}
        <div className="callout-body">{children}</div>
      </div>
    </div>
  );
}

export function ImportantCallout({ children, title = 'Important', className = '' }) {
  return (
    <div className={`callout callout-important ${className}`} role="note">
      <div className="callout-icon" aria-hidden="true">📌</div>
      <div className="callout-content">
        {title && <h5 className="callout-title">{title}</h5>}
        <div className="callout-body">{children}</div>
      </div>
    </div>
  );
}

export function StandardNoteCallout({ children, title = 'Standard Note', className = '' }) {
  return (
    <div className={`callout callout-standard ${className}`} role="note">
      <div className="callout-icon" aria-hidden="true">📋</div>
      <div className="callout-content">
        {title && <h5 className="callout-title">{title}</h5>}
        <div className="callout-body">{children}</div>
      </div>
    </div>
  );
}

/**
 * Incorrect/Correct pattern for showing common mistakes
 */
export function IncorrectCorrect({ incorrect, correct, incorrectLabel = 'Incorrect', correctLabel = 'Correct' }) {
  const incorrectHighlighted = incorrect ? highlightC(incorrect) : '';
  const correctHighlighted = correct ? highlightC(correct) : '';

  return (
    <div className="incorrect-correct">
      <div className="incorrect-correct-item incorrect">
        <h6>{incorrectLabel}</h6>
        <TokenTooltip key={incorrect}><pre><code className="language-c" dangerouslySetInnerHTML={{ __html: incorrectHighlighted }} /></pre></TokenTooltip>
      </div>
      <div className="incorrect-correct-item correct">
        <h6>{correctLabel}</h6>
        <TokenTooltip key={correct}><pre><code className="language-c" dangerouslySetInnerHTML={{ __html: correctHighlighted }} /></pre></TokenTooltip>
      </div>
    </div>
  );
}