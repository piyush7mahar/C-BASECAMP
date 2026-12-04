import { useState, useMemo, useEffect, useRef } from 'react';
import { highlightC } from '../../utils/syntaxHighlight';
import TokenTooltip from './TokenTooltip';

/**
 * Reusable CodeExample component
 * Supports: title, source code, language, copy button, expected output, explanation, notes
 * Features: Syntax highlighting, line numbers, copy button with feedback,
 * interactive token tooltips (Stage 4C), terminal-style OUTPUT panel
 */
export default function CodeExample({
  title,
  code,
  language = 'c',
  output,
  explanation,
  notes,
  showLineNumbers = true,
  className = '',
}) {
  const [copied, setCopied] = useState(false);
  const [legendOpen, setLegendOpen] = useState(false);

  const copyTimer = useRef(null);
  useEffect(() => () => clearTimeout(copyTimer.current), []);

  const handleCopy = async () => {
    let worked = false;
    try {
      await navigator.clipboard.writeText(code);
      worked = true;
    } catch {
      const currentFocus = document.activeElement;
      const textarea = document.createElement('textarea');
      textarea.value = code;
      textarea.setAttribute('readonly', '');
      Object.assign(textarea.style, { position: 'fixed', insetInlineStart: '-9999px' });
      document.body.appendChild(textarea);
      try {
        textarea.select();
        worked = document.execCommand('copy');
      } catch {
        worked = false;
      } finally {
        textarea.remove();
        currentFocus?.focus({ preventScroll: true });
      }
    }
    clearTimeout(copyTimer.current);
    setCopied(worked ? 'done' : 'failed');
    copyTimer.current = setTimeout(() => setCopied(false), 2600);
  };

  // Highlighted HTML for C code (reuse Stage 4B tokenizer)
  const highlightedCode = useMemo(() => {
    if (language !== 'c') return null;
    return highlightC(code);
  }, [code, language]);

  // Determine if we should show line numbers (multiline code)
  const shouldShowLineNumbers = showLineNumbers && code.includes('\n');

  const codeLines = useMemo(() => {
    if (!shouldShowLineNumbers) return null;
    return code.split('\n');
  }, [code, shouldShowLineNumbers]);

  return (
    <div className={`code-example ${className}`}>
      {title && <h4 className="code-example-title">{title}</h4>}

      <div className="code-example-header">
        <span className="code-language">C</span>

        <div className="code-example-actions">
          {legendOpen ? (
            <button
              type="button"
              className="copy-code-btn legend-toggle active"
              onClick={() => setLegendOpen(false)}
              aria-pressed="true"
              title="Hide legend"
            >
              Hide legend
            </button>
          ) : (
            <button
              type="button"
              className="copy-code-btn legend-toggle"
              onClick={() => setLegendOpen(true)}
              aria-pressed="false"
              title="Show token legend"
            >
              Understand this code
            </button>
          )}

          <button
            type="button"
            className="copy-code-btn"
            onClick={handleCopy}
            aria-label="Copy code to clipboard"
            title="Copy to clipboard"
          >
            {copied === 'done' ? '✓ Copied' : copied === 'failed' ? 'Copy failed' : 'Copy'}
          </button>
          <span className="visually-hidden" role="status">
            {copied === 'done' ? 'Code copied to the clipboard.' : copied === 'failed' ? 'Could not copy. Select the code to copy it manually.' : ''}
          </span>
        </div>
      </div>

      {legendOpen && (
        <div className="code-legend">
          <h6 className="code-legend-title">Token categories</h6>
          <ul className="code-legend-list">
            <li><span className="legend-token token-keyword">keyword</span> Keyword — reserved word with special meaning</li>
            <li><span className="legend-token token-type">type</span> Data type — kind of data a variable holds</li>
            <li><span className="legend-token token-function">function</span> Function — reusable block of code</li>
            <li><span className="legend-token token-operator">operator</span> Operator — performs an operation</li>
            <li><span className="legend-token token-string">string</span> String literal — text in double quotes</li>
            <li><span className="legend-token token-char">char</span> Character literal — single character</li>
            <li><span className="legend-token token-number">number</span> Numeric constant — fixed numeric value</li>
            <li><span className="legend-token token-comment">comment</span> Comment — ignored by compiler</li>
            <li><span className="legend-token token-preprocessor">preprocessor</span> Preprocessor directive — processed before compilation</li>
            <li><span className="legend-token token-identifier">identifier</span> Identifier — programmer-defined name</li>
          </ul>
        </div>
      )}

      <div className="code-block-wrapper">
        <TokenTooltip key={code}>
          <pre className="code-block">
            <code className="language-c">
              {shouldShowLineNumbers && highlightedCode ? (
                codeLines.map((line, idx) => (
                  <div key={idx} className="code-line">
                    <span className="line-number" aria-hidden="true" data-line={idx + 1}></span>
                    <span className="line-content" dangerouslySetInnerHTML={{ __html: highlightC(line) }} />
                  </div>
                ))
              ) : highlightedCode ? (
                <span dangerouslySetInnerHTML={{ __html: highlightedCode }} />
              ) : (
                code
              )}
            </code>
          </pre>
        </TokenTooltip>
      </div>

      {output && (
        <div className="output-panel">
          <div className="output-header">
            <span className="output-label">OUTPUT</span>
          </div>
          <pre className="output-content">{output}</pre>
        </div>
      )}

      {explanation && (
        <div className="explanation-block">
          <h5>Explanation</h5>
          <div className="explanation-content">{explanation}</div>
        </div>
      )}

      {notes && (
        <div className="notes-block">
          <h5>Notes</h5>
          <div className="notes-content">{notes}</div>
        </div>
      )}

    </div>
  );
}
