import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/playground.css';

const STARTER = '#include <stdio.h>\n\nint main(void)\n{\n    printf("Hello, C Basecamp!\\n");\n    return 0;\n}\n';
const SOURCE_LIMIT = 48_000;
// A phone keyboard can shrink the visual viewport without changing the
// layout viewport. Fit the focused editor to it without chasing caret moves,
// taking over normal page scrolling, or assuming every small window is a phone.
function useEditorVisualViewport(editor) {
  useEffect(() => {
    const field = editor.current;
    const viewport = window.visualViewport;
    if (!field || !viewport) return undefined;
    let baseline = 0;
    let frame = 0;

    const clear = () => {
      cancelAnimationFrame(frame);
      field.style.removeProperty('--c-play-focused-height');
      field.removeAttribute('data-c-play-keyboard');
    };
    const fit = () => {
      if (document.activeElement !== field || Math.abs(viewport.scale - 1) > .05 ||
          baseline - viewport.height < 78) {
        clear();
        return;
      }
      field.setAttribute('data-c-play-keyboard', '');
      field.style.setProperty('--c-play-focused-height', Math.max(52, Math.floor(viewport.height * .48)) + 'px');
      const rect = field.getBoundingClientRect();
      const header = document.querySelector('.site-header');
      const top = Math.max(viewport.offsetTop, header?.getBoundingClientRect().bottom || 0) + 12;
      const bottom = viewport.offsetTop + viewport.height - 14;
      const shift = rect.top < top ? rect.top - top : rect.bottom > bottom ? rect.bottom - bottom : 0;
      if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: 'instant' });
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    };
    const focus = () => {
      baseline = Math.max(window.innerHeight, viewport.height);
      schedule();
    };

    field.addEventListener('focus', focus);
    field.addEventListener('blur', clear);
    viewport.addEventListener('resize', schedule);
    return () => {
      clear();
      field.removeEventListener('focus', focus);
      field.removeEventListener('blur', clear);
      viewport.removeEventListener('resize', schedule);
    };
  }, [editor]);
}

// The editor makes no requests and never writes drafts to account storage.
export default function Playground() {
  const [source, setSource] = useState(STARTER);
  const [status, setStatus] = useState('Ready to edit.');
  const editor = useRef(null);
  useEditorVisualViewport(editor);
  useEffect(() => {
    const main = editor.current?.closest('.valley-content-page');
    main?.classList.add('basecamp-playground-route');
    return () => main?.classList.remove('basecamp-playground-route');
  }, []);

  function reset() {
    setSource(STARTER);
    setStatus('Starter code restored.');
  }

  function runCode(event) {
    event.preventDefault();
    if (!source.trim()) {
      setStatus('Add some C code first.');
      editor.current?.focus();
      return;
    }
    setStatus('No C compiler is bundled in this build. No code was executed.');
  }

  function download() {
    const url = URL.createObjectURL(new Blob([source], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'main.c';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="c-playground">
      <div className="c-playhead">
        <p className="c-play-kicker">C BASECAMP / TRAIL TERMINAL</p>
        <h1>BUILD YOUR OWN CODE</h1>
        <p>Write and edit C in the Basecamp terminal.</p>
        <Link className="c-play-home" to="/">← Back to Basecamp</Link>
      </div>
      <p className="c-play-offline" id="c-play-runtime">
        The local C compiler isn’t included in this build. You can still edit, reset, and download your code. Run won’t send it anywhere or show simulated output.
      </p>
      <form className="c-play-workbench" onSubmit={runCode}>
        <div className="c-play-panel">
          <div className="c-play-panel-label">
            <label htmlFor="c-play-source">EDITOR</label>
            <span>main.c</span>
          </div>
          <textarea
            id="c-play-source" ref={editor} className="c-play-source" value={source}
            onChange={(event) => setSource(event.target.value)} rows={13} maxLength={SOURCE_LIMIT}
            spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" wrap="off"
            aria-describedby="c-play-editor-help"
          />
          <p id="c-play-editor-help" className="c-play-help">Tab moves focus to the next control. Use spaces to indent.</p>
          <div className="c-play-buttons">
            <button type="submit" className="c-play-primary" aria-describedby="c-play-runtime">RUN</button>
            <button type="button" onClick={reset}>RESET</button>
            <button type="button" onClick={download}>DOWNLOAD .C</button>
          </div>
        </div>
        <section className="c-play-panel c-play-output" aria-labelledby="c-play-output-title">
          <div className="c-play-panel-label">
            <h2 id="c-play-output-title">OUTPUT</h2>
            <span>stdout / stderr</span>
          </div>
          <p className="c-play-status" role="status">{status}</p>
        </section>
      </form>
    </div>
  );
}
