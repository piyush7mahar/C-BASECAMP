import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/playground.css';

const STARTER = '#include <stdio.h>\n\nint main(void)\n{\n    printf("Hello, C Basecamp!\\n");\n    return 0;\n}\n';
const SOURCE_LIMIT = 48_000;
// The editor makes no requests and never writes drafts to account storage.
export default function Playground() {
  const [source, setSource] = useState(STARTER);
  const [status, setStatus] = useState('Ready to edit.');
  const editor = useRef(null);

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
