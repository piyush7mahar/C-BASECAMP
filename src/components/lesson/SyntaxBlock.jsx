import { highlightC } from '../../utils/syntaxHighlight';
import TokenTooltip from './TokenTooltip';

/**
 * SyntaxBlock component
 * Renders visually distinct syntax blocks for language constructs
 * Not confused with complete executable examples
 * Now with C syntax highlighting and interactive token tooltips (Stage 4C)
 */
export default function SyntaxBlock({ children, title, className = '' }) {
  // Children can be a string (template literal) or JSX
  const code = typeof children === 'string' ? children : '';
  const highlightedCode = code ? highlightC(code) : null;

  if (!highlightedCode) {
    return (
      <div className={`syntax-block ${className}`}>
        {title && <h5 className="syntax-block-title">{title}</h5>}
        <pre className="syntax-content">
          <code>{children}</code>
        </pre>
      </div>
    );
  }

  return (
    <div className={`syntax-block ${className}`}>
      {title && <h5 className="syntax-block-title">{title}</h5>}
      <div className="syntax-block-wrapper">
        <TokenTooltip key={code}>
          <pre className="syntax-content">
            <code className="language-c" dangerouslySetInnerHTML={{ __html: highlightedCode }} />
          </pre>
        </TokenTooltip>
      </div>
    </div>
  );
}
