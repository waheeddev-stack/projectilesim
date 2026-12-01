import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

/** "Save experiment" with an optional note for all unsaved runs on screen. Requires login. */
export default function SaveBar({ user, runs = [], savedIds, onSave }) {
  const [note, setNote] = useState('');
  const [status, setStatus] = useState({ busy: false, error: '', savedCount: 0 });

  const unsavedRuns = runs.filter((r) => !savedIds?.has(r.id));
  const hasRuns = runs.length > 0;
  const allSaved = hasRuns && unsavedRuns.length === 0;

  useEffect(() => {
    if (!hasRuns) {
      setStatus({ busy: false, error: '', savedCount: 0 });
    }
  }, [hasRuns]);

  if (!user) {
    return (
      <section className="panel panel--compact">
        <h2>Save experiment</h2>
        <p style={{ margin: 0 }} className="text-dim">
          <Link to="/login">Log in</Link> or <Link to="/register">register</Link> to save experiments.
        </p>
      </section>
    );
  }

  async function submit(e) {
    e.preventDefault();
    if (!unsavedRuns.length) return;
    const count = unsavedRuns.length;
    setStatus({ busy: true, error: '', savedCount: 0 });
    try {
      await onSave(unsavedRuns, note);
      setNote('');
      setStatus({ busy: false, error: '', savedCount: count });
    } catch (err) {
      setStatus({ busy: false, error: err.message, savedCount: 0 });
    }
  }

  const labelCount = unsavedRuns.length;
  const savedCount = status.savedCount || runs.length;
  const runWord = (n) => (n === 1 ? 'run' : 'runs');

  return (
    <section className="panel panel--compact" aria-labelledby="save-title">
      <h2 id="save-title">Save experiment</h2>
      <form onSubmit={submit} className="row">
        <label className="sr-only" htmlFor="note">
          Note (optional)
        </label>
        <input
          id="note"
          className="input"
          style={{ flex: '1 1 14rem', width: 'auto' }}
          maxLength={500}
          placeholder="Note (optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <button className="button button--primary" type="submit" disabled={!unsavedRuns.length || status.busy}>
          {status.busy
            ? `Saving ${labelCount} ${runWord(labelCount)}...`
            : allSaved
              ? 'Saved'
              : labelCount > 0
                ? `Save ${labelCount} ${runWord(labelCount)}`
                : 'Save'}
        </button>
      </form>
      <div aria-live="polite">
        {allSaved && (
          <p className="text-ok" style={{ margin: '0.6rem 0 0' }}>
            Saved {savedCount} {runWord(savedCount)}. See {savedCount === 1 ? 'it' : 'them'} in{' '}
            <Link to="/history">History</Link>.
          </p>
        )}
        {status.error && (
          <p className="field__error" role="alert" style={{ margin: '0.6rem 0 0' }}>
            {status.error}
          </p>
        )}
        {!hasRuns && (
          <p className="text-dim" style={{ margin: '0.6rem 0 0' }}>
            Launch a run first.
          </p>
        )}
      </div>
    </section>
  );
}
