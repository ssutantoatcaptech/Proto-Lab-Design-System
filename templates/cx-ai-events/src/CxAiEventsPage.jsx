import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CX_AREAS, PROMPTS, SESSIONS, TRACKS } from './sessionsData';
import './cx-ai-events.css';

const ASSET = import.meta.env.BASE_URL;
const STORE_KEY = 'cxAiEvents.v1';

const NAV = [
  { id: 'how', label: 'How it works' },
  { id: 'sessions', label: 'Sessions' },
  { id: 'demo', label: 'Prompt to prototype' },
  { id: 'pitch', label: 'Pitch an idea' },
];

function loadStore() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    return { saved: raw.saved || [], pitches: raw.pitches || [] };
  } catch {
    return { saved: [], pitches: [] };
  }
}

const fmtDay = (iso) => new Date(iso).toLocaleDateString('en-US', { day: 'numeric' });
const fmtMonth = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'short' });
const fmtWeekday = (iso) => new Date(iso).toLocaleDateString('en-US', { weekday: 'long' });
const fmtTime = (iso) =>
  new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' });

function icsStamp(iso) {
  return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function downloadIcs(session) {
  const body = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CapTech//CX AI Show and Tell//EN',
    'BEGIN:VEVENT',
    `UID:${session.id}@cx-ai-show-and-tell`,
    `DTSTAMP:${icsStamp(new Date().toISOString())}`,
    `DTSTART:${icsStamp(session.start)}`,
    `DTEND:${icsStamp(session.end)}`,
    `SUMMARY:CX + AI Show & Tell: ${session.title}`,
    `DESCRIPTION:${session.summary}`,
    'LOCATION:Richmond office and Microsoft Teams',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `cx-ai-show-and-tell-${session.id}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Icon({ name, size = 48, alt = '' }) {
  return <img className="cxe-icon" src={`${ASSET}icons/${name}.svg`} width={size} height={size} alt={alt} />;
}

/* ---------------- Terminal demo ---------------- */
function Terminal({ example, runKey }) {
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [typed, setTyped] = useState(reduce ? example.prompt.length : 0);
  const [stepCount, setStepCount] = useState(reduce ? example.steps.length + 1 : 0);

  useEffect(() => {
    if (reduce) {
      setTyped(example.prompt.length);
      setStepCount(example.steps.length + 1);
      return undefined;
    }
    setTyped(0);
    setStepCount(0);
    let i = 0;
    let stepTimer;
    const typer = setInterval(() => {
      i += 1;
      setTyped(i);
      if (i >= example.prompt.length) {
        clearInterval(typer);
        let s = 0;
        stepTimer = setInterval(() => {
          s += 1;
          setStepCount(s);
          if (s > example.steps.length) clearInterval(stepTimer);
        }, 650);
      }
    }, 22);
    return () => {
      clearInterval(typer);
      clearInterval(stepTimer);
    };
  }, [example, runKey, reduce]);

  const done = stepCount > example.steps.length;

  return (
    <div className="cxe-term" role="region" aria-label="Claude Code session replay" aria-live="polite">
      <div className="cxe-term__bar">
        <span className="cxe-term__dot" />
        <span className="cxe-term__dot" />
        <span className="cxe-term__dot" />
        <span className="cxe-term__title">claude</span>
      </div>
      <div className="cxe-term__body">
        <p className="cxe-term__prompt">
          <span className="cxe-term__caret">&gt;</span>
          {example.prompt.slice(0, typed)}
          {typed < example.prompt.length && <span className="cxe-term__cursor" />}
        </p>
        <ul className="cxe-term__steps">
          {example.steps.slice(0, stepCount).map((s, idx) => (
            <li key={s}>
              <span className={idx < stepCount - 1 || done ? 'is-done' : 'is-working'} aria-hidden="true">
                {idx < stepCount - 1 || done ? '✓' : '•'}
              </span>
              {s}
            </li>
          ))}
        </ul>
        {done && <p className="cxe-term__result">{example.result}</p>}
      </div>
    </div>
  );
}

/* ---------------- Page ---------------- */
export default function CxAiEventsPage() {
  const [params, setParams] = useSearchParams();
  const trackParam = params.get('track');
  const track = TRACKS.some((t) => t.id === trackParam) ? trackParam : 'all';
  const promptParam = params.get('demo');
  const example = PROMPTS.find((p) => p.id === promptParam) || PROMPTS[0];

  const [store, setStore] = useState(loadStore);
  const [toast, setToast] = useState(null);
  const [runKey, setRunKey] = useState(0);
  const [active, setActive] = useState('');
  const [form, setForm] = useState({ name: '', title: '', area: '', detail: '' });
  const [touched, setTouched] = useState({});
  const [justSent, setJustSent] = useState(false);
  const toastTimer = useRef();

  useEffect(() => {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  }, [store]);

  useEffect(() => {
    document.title = 'CX + AI Show & Tell | CapTech';
  }, []);

  // Highlight the nav item for the section in view.
  useEffect(() => {
    const onScroll = () => {
      const line = window.innerHeight * 0.35;
      let current = '';
      NAV.forEach((n) => {
        const el = document.getElementById(n.id);
        if (el && el.getBoundingClientRect().top <= line) current = n.id;
      });
      const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setActive(bottom ? NAV[NAV.length - 1].id : current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Restore scroll position from the hash on load.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }, []);

  const showToast = useCallback((message, undo) => {
    clearTimeout(toastTimer.current);
    setToast({ message, undo });
    toastTimer.current = setTimeout(() => setToast(null), 5000);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const onKey = (e) => e.key === 'Escape' && setToast(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toast]);

  const goTo = (id) => (e) => {
    e?.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#${id}`);
  };

  const setParam = (key, value, fallback) => {
    const next = new URLSearchParams(params);
    if (value === fallback) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const counts = useMemo(() => {
    const c = { all: SESSIONS.length };
    SESSIONS.forEach((s) => {
      c[s.track] = (c[s.track] || 0) + 1;
    });
    return c;
  }, []);

  const visible = SESSIONS.filter((s) => track === 'all' || s.track === track);
  const savedCount = store.saved.length;

  const toggleSeat = (s) => {
    const isSaved = store.saved.includes(s.id);
    setStore((prev) => ({
      ...prev,
      saved: isSaved ? prev.saved.filter((x) => x !== s.id) : [...prev.saved, s.id],
    }));
    if (isSaved) {
      showToast('Seat released.', () => setStore((p) => ({ ...p, saved: [...p.saved, s.id] })));
    } else {
      showToast(`Seat saved for ${fmtMonth(s.start)} ${fmtDay(s.start)}.`);
    }
  };

  // Pitch form
  const errors = {
    name: form.name.trim() ? '' : 'Add your name so we know who to follow up with.',
    title: form.title.trim().length >= 6 ? '' : 'Give your idea a short title, at least 6 characters.',
    area: form.area ? '' : 'Choose the CX area that fits best.',
    detail: form.detail.trim().length >= 20 ? '' : 'Tell us what you would show, at least 20 characters.',
  };
  const valid = Object.values(errors).every((e) => !e);
  const update = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value.slice(0, k === 'detail' ? 280 : 80) }));
    setJustSent(false);
  };
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));

  const submitPitch = (e) => {
    e.preventDefault();
    if (!valid) {
      setTouched({ name: true, title: true, area: true, detail: true });
      return;
    }
    const pitch = { id: `p${Date.now()}`, ...form, created: new Date().toISOString() };
    setStore((p) => ({ ...p, pitches: [pitch, ...p.pitches] }));
    setForm({ name: form.name, title: '', area: '', detail: '' });
    setTouched({});
    setJustSent(true);
    showToast('Idea sent. The organizers will reach out before the next session.');
  };

  const removePitch = (pitch) => {
    const idx = store.pitches.findIndex((p) => p.id === pitch.id);
    setStore((p) => ({ ...p, pitches: p.pitches.filter((x) => x.id !== pitch.id) }));
    showToast('Idea removed.', () =>
      setStore((p) => {
        const next = [...p.pitches];
        next.splice(idx, 0, pitch);
        return { ...p, pitches: next };
      })
    );
  };

  const fieldErr = (k) => touched[k] && errors[k];

  return (
    <div className="cxe">
      <a className="cxe-skip" href="#main" onClick={goTo('main')}>
        Skip to content
      </a>

      {/* Header */}
      <header className="cxe-header">
        <div className="cxe-wrap cxe-header__inner">
          <a href="#top" onClick={goTo('top')} className="cxe-logo" aria-label="CapTech, back to top">
            <img src={`${ASSET}captech-logo-blue.svg`} alt="CapTech" />
          </a>
          <nav className="cxe-nav" aria-label="Page sections">
            {NAV.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                onClick={goTo(n.id)}
                className={active === n.id ? 'is-active' : ''}
                aria-current={active === n.id ? 'true' : undefined}
              >
                {n.label}
              </a>
            ))}
          </nav>
          <a href="#sessions" onClick={goTo('sessions')} className="cxe-btn cxe-btn--primary cxe-btn--sm">
            {savedCount ? `My seats (${savedCount})` : 'Save a seat'}
          </a>
        </div>
      </header>

      <main id="main">
        {/* Hero */}
        <section id="top" className="cxe-hero">
          <div className="cxe-wrap cxe-hero__grid">
            <div className="cxe-hero__copy">
              <p className="cxe-eyebrow">CX + AI Show &amp; Tell · Winter and spring 2027</p>
              <h1 className="cxe-h1">
                Customer experience ideas, <span className="cxe-mark">built live</span> with Claude Code.
              </h1>
              <p className="cxe-lead">
                A monthly session where CapTechers bring a real CX problem, prototype it in front of the room, and
                leave with something clients can click, not just a slide.
              </p>
              <div className="cxe-hero__ctas">
                <a href="#sessions" onClick={goTo('sessions')} className="cxe-btn cxe-btn--primary">
                  See upcoming sessions
                </a>
                <a href="#pitch" onClick={goTo('pitch')} className="cxe-link">
                  Pitch an idea <span aria-hidden="true">→</span>
                </a>
              </div>
              <ul className="cxe-meta">
                <li>
                  <Icon name="time-calendar" size={32} />
                  <span>
                    <strong>Second Thursday</strong>
                    <br />
                    every month
                  </span>
                </li>
                <li>
                  <Icon name="time-clock" size={32} />
                  <span>
                    <strong>45 minutes</strong>
                    <br />
                    12:00 PM ET
                  </span>
                </li>
                <li>
                  <Icon name="location-pin" size={32} />
                  <span>
                    <strong>Hybrid</strong>
                    <br />
                    Richmond and Teams
                  </span>
                </li>
              </ul>
            </div>
            <figure className="cxe-hero__media">
              <img
                className="cxe-hero__photo"
                src={`${ASSET}photos/2025_CapTecher_CLT-13.jpg`}
                alt="Smiling man writing on a whiteboard as colleagues watch"
              />
              <div className="cxe-hero__chip" aria-hidden="true">
                <span>
                  <span className="cxe-term__caret">&gt;</span>claude &quot;make this journey clickable&quot;
                </span>
                <span className="cxe-hero__chipok">✓ done in 4m</span>
              </div>
            </figure>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="cxe-section">
          <div className="cxe-wrap">
            <header className="cxe-sechead">
              <p className="cxe-eyebrow">How it works</p>
              <h2 className="cxe-h2">One idea. One session. Something you can click.</h2>
            </header>
            <ol className="cxe-steps">
              {[
                {
                  icon: 'design-customer-experience-pen',
                  title: 'Bring a real CX moment',
                  body: 'A pain point from a client, a journey step that breaks, or a question your team keeps asking.',
                },
                {
                  icon: 'ai-capabilities-sparkle-automate',
                  title: 'Build it with Claude Code',
                  body: 'The presenter prompts, the room steers. Screens, copy and logic take shape in real time.',
                },
                {
                  icon: 'people-presentation',
                  title: 'Show, tell and test',
                  body: 'We click through the result together, capture feedback, and share the repo afterward.',
                },
              ].map((s, i) => (
                <li key={s.title} className="cxe-step">
                  <Icon name={s.icon} size={64} />
                  <span className="cxe-step__num">0{i + 1}</span>
                  <h3 className="cxe-h3">{s.title}</h3>
                  <p>{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Sessions */}
        <section id="sessions" className="cxe-section cxe-section--tint">
          <div className="cxe-wrap">
            <header className="cxe-sechead cxe-sechead--row">
              <div>
                <p className="cxe-eyebrow">Upcoming sessions</p>
                <h2 className="cxe-h2">Save a seat, add it to your calendar.</h2>
              </div>
              <p className="cxe-sechead__note" aria-live="polite">
                {savedCount ? `${savedCount} of ${SESSIONS.length} seats saved` : 'No seats saved yet'}
              </p>
            </header>

            <div className="cxe-chips" role="tablist" aria-label="Filter sessions by track">
              {TRACKS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={track === t.id}
                  className={`cxe-chip ${track === t.id ? 'is-active' : ''}`}
                  onClick={() => setParam('track', t.id, 'all')}
                >
                  {t.label}
                  <span className="cxe-chip__count">{counts[t.id] || 0}</span>
                </button>
              ))}
            </div>

            <ul className="cxe-sessions">
              {visible.map((s) => {
                const saved = store.saved.includes(s.id);
                const trackLabel = TRACKS.find((t) => t.id === s.track)?.label;
                return (
                  <li key={s.id} className={`cxe-session ${saved ? 'is-saved' : ''}`}>
                    <div className="cxe-session__date" aria-hidden="true">
                      <span>{fmtMonth(s.start)}</span>
                      <strong>{fmtDay(s.start)}</strong>
                    </div>
                    <div className="cxe-session__body">
                      <p className="cxe-session__meta">
                        <span className="cxe-tag">{trackLabel}</span>
                        {fmtWeekday(s.start)}, {fmtMonth(s.start)} {fmtDay(s.start)} · {fmtTime(s.start)} ET · Hosted by{' '}
                        {s.host}
                      </p>
                      <h3 className="cxe-h3">{s.title}</h3>
                      <p className="cxe-session__summary">{s.summary}</p>
                    </div>
                    <div className="cxe-session__actions">
                      <button
                        type="button"
                        className={`cxe-btn ${saved ? 'cxe-btn--saved' : 'cxe-btn--outline'}`}
                        aria-pressed={saved}
                        onClick={() => toggleSeat(s)}
                      >
                        {saved ? '✓ Seat saved' : 'Save my seat'}
                      </button>
                      <button type="button" className="cxe-btn cxe-btn--ghost" onClick={() => downloadIcs(s)}>
                        Add to calendar
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            {visible.length === 0 && (
              <div className="cxe-empty">
                <p>No sessions in this track yet.</p>
                <button type="button" className="cxe-link" onClick={() => setParam('track', 'all', 'all')}>
                  Show all sessions
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Prompt to prototype */}
        <section id="demo" className="cxe-section cxe-section--dark">
          <div className="cxe-wrap cxe-demo">
            <div className="cxe-demo__copy">
              <p className="cxe-eyebrow cxe-eyebrow--onDark">Prompt to prototype</p>
              <h2 className="cxe-h2">See what a single prompt sets in motion.</h2>
              <p className="cxe-lead">
                Pick a sample idea. This is the kind of loop you will watch live: plain language in, a working
                customer experience out.
              </p>
              <div className="cxe-demo__chips" role="radiogroup" aria-label="Sample ideas">
                {PROMPTS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={example.id === p.id}
                    className={`cxe-chip cxe-chip--dark ${example.id === p.id ? 'is-active' : ''}`}
                    onClick={() => {
                      setParam('demo', p.id, PROMPTS[0].id);
                      setRunKey((k) => k + 1);
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <button type="button" className="cxe-link cxe-link--onDark" onClick={() => setRunKey((k) => k + 1)}>
                <span aria-hidden="true">↻</span> Replay
              </button>
            </div>
            <div className="cxe-demo__stage">
              <img
                className="cxe-demo__illo"
                src={`${ASSET}illustrations/illustration-3-dark.png`}
                alt=""
                aria-hidden="true"
              />
              <Terminal example={example} runKey={runKey} />
            </div>
          </div>
        </section>

        {/* Gallery */}
        <section className="cxe-section">
          <div className="cxe-wrap">
            <header className="cxe-sechead">
              <p className="cxe-eyebrow">From past sessions</p>
              <h2 className="cxe-h2">Less presenting, more building together.</h2>
            </header>
            <div className="cxe-gallery">
              <figure className="cxe-gallery__lg">
                <img
                  src={`${ASSET}photos/2024_CapTecher_RIC-26.jpg`}
                  alt="Five colleagues around a wooden table, one pointing upward"
                  loading="lazy"
                />
                <figcaption>The room votes on which prototype to push further.</figcaption>
              </figure>
              <figure>
                <img
                  src={`${ASSET}photos/2025_CapTecher_CLT-10.jpg`}
                  alt="Man placing sticky notes on a glass wall during brainstorming"
                  loading="lazy"
                />
                <figcaption>Sticky notes become prompts.</figcaption>
              </figure>
              <figure>
                <img
                  src={`${ASSET}photos/2024_CapTecher_DC-24.jpg`}
                  alt="Man wearing a headset gestures in front of a laptop"
                  loading="lazy"
                />
                <figcaption>Testing new surfaces, live.</figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* Pitch */}
        <section id="pitch" className="cxe-section cxe-section--tint">
          <div className="cxe-wrap cxe-pitch">
            <div className="cxe-pitch__intro">
              <p className="cxe-eyebrow">Pitch an idea</p>
              <h2 className="cxe-h2">Have a CX problem worth building live?</h2>
              <p className="cxe-lead">
                No code needed. Bring the problem, we will pair you with someone who has run a session before.
              </p>
              <img
                className="cxe-pitch__illo"
                src={`${ASSET}illustrations/illustration-5-light.png`}
                alt=""
                aria-hidden="true"
              />
            </div>

            <div className="cxe-card">
              <form onSubmit={submitPitch} noValidate>
                <div className="cxe-field">
                  <label htmlFor="pitch-name">Your name</label>
                  <input
                    id="pitch-name"
                    value={form.name}
                    onChange={update('name')}
                    onBlur={blur('name')}
                    placeholder="e.g. Jordan Lee"
                    aria-invalid={!!fieldErr('name')}
                    aria-describedby="pitch-name-err"
                    autoComplete="name"
                  />
                  <p id="pitch-name-err" className="cxe-err">{fieldErr('name')}</p>
                </div>
                <div className="cxe-field">
                  <label htmlFor="pitch-title">Idea title</label>
                  <input
                    id="pitch-title"
                    value={form.title}
                    onChange={update('title')}
                    onBlur={blur('title')}
                    placeholder="e.g. Self serve returns that never need a call"
                    aria-invalid={!!fieldErr('title')}
                    aria-describedby="pitch-title-err"
                  />
                  <p id="pitch-title-err" className="cxe-err">{fieldErr('title')}</p>
                </div>
                <div className="cxe-field">
                  <label htmlFor="pitch-area">CX area</label>
                  <select
                    id="pitch-area"
                    value={form.area}
                    onChange={update('area')}
                    onBlur={blur('area')}
                    aria-invalid={!!fieldErr('area')}
                    aria-describedby="pitch-area-err"
                  >
                    <option value="">Choose one</option>
                    {CX_AREAS.map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </select>
                  <p id="pitch-area-err" className="cxe-err">{fieldErr('area')}</p>
                </div>
                <div className="cxe-field">
                  <label htmlFor="pitch-detail">
                    What would you show?
                    <span className="cxe-count">{form.detail.length}/280</span>
                  </label>
                  <textarea
                    id="pitch-detail"
                    rows={4}
                    value={form.detail}
                    onChange={update('detail')}
                    onBlur={blur('detail')}
                    placeholder="e.g. A returns flow that reads the order, suggests an exchange, and books a pickup."
                    aria-invalid={!!fieldErr('detail')}
                    aria-describedby="pitch-detail-err"
                  />
                  <p id="pitch-detail-err" className="cxe-err">{fieldErr('detail')}</p>
                </div>
                <div className="cxe-form__foot">
                  <button type="submit" className="cxe-btn cxe-btn--primary" disabled={!valid}>
                    Send my idea
                  </button>
                  <p className="cxe-hint">
                    {valid ? 'Looks good. Ready to send.' : 'Fill in all four fields to send.'}
                  </p>
                </div>
                {justSent && (
                  <p className="cxe-success" role="status">
                    ✓ Thanks! Your idea is in the queue below.
                  </p>
                )}
              </form>

              <div className="cxe-pitches">
                <h3 className="cxe-h4">Your pitches</h3>
                {store.pitches.length === 0 ? (
                  <p className="cxe-muted">Ideas you send will appear here so you can track or withdraw them.</p>
                ) : (
                  <ul>
                    {store.pitches.map((p) => (
                      <li key={p.id} className="cxe-pitch-item">
                        <div>
                          <p className="cxe-pitch-item__title">{p.title}</p>
                          <p className="cxe-muted">
                            {p.area} · sent {new Date(p.created).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="cxe-remove"
                          onClick={() => removePitch(p)}
                          aria-label={`Withdraw ${p.title}`}
                        >
                          Withdraw
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="cxe-footer">
        <div className="cxe-wrap cxe-footer__inner">
          <img src={`${ASSET}captech-logo-white.svg`} alt="CapTech" className="cxe-footer__logo" />
          <p>CX + AI Show &amp; Tell is a CapTech Customer Experience community series.</p>
          <nav aria-label="Footer">
            {NAV.map((n) => (
              <a key={n.id} href={`#${n.id}`} onClick={goTo(n.id)}>
                {n.label}
              </a>
            ))}
          </nav>
        </div>
      </footer>

      {toast && (
        <div className="cxe-toast" role="status">
          <span>{toast.message}</span>
          {toast.undo && (
            <button
              type="button"
              onClick={() => {
                toast.undo();
                setToast(null);
              }}
            >
              Undo
            </button>
          )}
          <button type="button" className="cxe-toast__x" aria-label="Dismiss" onClick={() => setToast(null)}>
            ×
          </button>
        </div>
      )}
    </div>
  );
}
