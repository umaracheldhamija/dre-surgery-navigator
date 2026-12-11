import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { strings, barrierKeys, type Lang, type Strings } from './strings'
import { families as seedFamilies, statuses, studyNumbers, type Family, type Status } from './data'

/* ---------- app state ---------- */

type Screen =
  | { name: 'lang' }
  | { name: 'welcome' }
  | { name: 'where' }
  | { name: 'hub' }
  | { name: 'topic'; id: TopicId }
  | { name: 'steps' }
  | { name: 'worries' }
  | { name: 'consent' }
  | { name: 'q'; index: number }
  | { name: 'next' }
  | { name: 'help' }
  | { name: 'done' }
  | { name: 'staffSignin' }
  | { name: 'staffList' }
  | { name: 'staffFamily'; id: string }
  | { name: 'staffStats' }

type TopicId = 'dre' | 'option' | 'cancant' | 'costs' | 'questions' | 'stories'
type Answers = Record<string, number | number[]>

interface Ctx {
  t: Strings
  lang: Lang
  showTags: boolean
  go: (s: Screen) => void
  back: () => void
}
const AppCtx = createContext<Ctx>(null!)
const useApp = () => useContext(AppCtx)

/* ---------- questionnaire definition ---------- */

interface QDef {
  key: keyof Strings['q']
  optsKey: keyof Strings['q']
  part: number
  multi?: boolean
  optional?: boolean
}
const questions: QDef[] = [
  { key: 'talked', optsKey: 'talkedOpts', part: 0 },
  { key: 'who', optsKey: 'whoOpts', part: 0 },
  { key: 'heard', optsKey: 'heardOpts', part: 1, multi: true },
  { key: 'confident', optsKey: 'confidentOpts', part: 1 },
  { key: 'hard', optsKey: 'hardOpts', part: 2, multi: true },
  { key: 'lang', optsKey: 'langOpts', part: 3, optional: true },
  { key: 'insurance', optsKey: 'insuranceOpts', part: 3, optional: true },
]

/* ---------- small building blocks ---------- */

type TagKind = 'clinical' | 'nav' | 'irb'

/** Wraps text that someone other than the designer must write or approve. */
function Review({ kind = 'clinical', children }: { kind?: TagKind; children: ReactNode }) {
  const { t, showTags } = useApp()
  const label = kind === 'clinical' ? t.reviewTag : kind === 'nav' ? t.navTag : t.irbTag
  return (
    <span className={showTags ? `review review-${kind}` : undefined}>
      {children}
      {showTags && <span className="tag">{label}</span>}
    </span>
  )
}

function Page({ title, sub, children }: { title: string; sub?: ReactNode; children: ReactNode }) {
  return (
    <main className="page">
      <h1>{title}</h1>
      {sub && <p className="sub">{sub}</p>}
      {children}
    </main>
  )
}

function BackLink() {
  const { t, back } = useApp()
  return (
    <button className="link back" onClick={back}>
      ← {t.back}
    </button>
  )
}

/* ---------- parent screens ---------- */

function LangScreen({ setLang }: { setLang: (l: Lang) => void }) {
  const { go } = useApp()
  return (
    <main className="page center">
      <h1>{strings.en.langTitle}</h1>
      <p className="sub">{strings.en.langSub}</p>
      <div className="stack">
        <button className="btn primary big" lang="en" onClick={() => { setLang('en'); go({ name: 'welcome' }) }}>English</button>
        <button className="btn primary big" lang="es" onClick={() => { setLang('es'); go({ name: 'welcome' }) }}>Español</button>
      </div>
    </main>
  )
}

function Welcome() {
  const { t, go } = useApp()
  return (
    <main className="page">
      <div className="hero" aria-hidden="true">
        <svg viewBox="0 0 200 90" width="100%" height="90">
          <circle cx="60" cy="40" r="16" className="ill-a" />
          <circle cx="100" cy="48" r="11" className="ill-b" />
          <circle cx="140" cy="40" r="16" className="ill-a" />
          <path d="M30 88c6-22 54-22 60 0M78 88c4-14 40-14 44 0M110 88c6-22 54-22 60 0" className="ill-c" />
        </svg>
      </div>
      <h1>{t.welcomeTitle}</h1>
      <p><Review>{t.welcomeBody}</Review></p>
      <p className="callout">{t.welcomeNotSignup}</p>
      <p className="muted">{t.welcomeTime}</p>
      <div className="stack">
        <button className="btn primary" onClick={() => go({ name: 'where' })}>{t.learnFirst}</button>
        <button className="btn" onClick={() => go({ name: 'consent' })}>{t.startCheckin}</button>
      </div>
    </main>
  )
}

function Where({ where, setWhere }: { where: number | null; setWhere: (n: number) => void }) {
  const { t, go } = useApp()
  return (
    <Page title={t.whereTitle} sub={<Review>{t.whereHelper}</Review>}>
      <BackLink />
      <div className="stack" role="radiogroup" aria-label={t.whereTitle}>
        {t.where.map((w, i) => (
          <button
            key={i}
            role="radio"
            aria-checked={where === i}
            className={`choice ${where === i ? 'selected' : ''}`}
            onClick={() => setWhere(i)}
          >
            {w}
          </button>
        ))}
      </div>
      <button className="btn primary" disabled={where === null} onClick={() => go({ name: 'hub' })}>{t.continue}</button>
    </Page>
  )
}

// Which topics to show first, by "Where are you now?" answer.
const topicOrder: Record<number, string[]> = {
  0: ['dre', 'option', 'worries', 'steps', 'costs', 'questions', 'cancant', 'stories'],
  1: ['steps', 'option', 'worries', 'costs', 'questions', 'cancant', 'dre', 'stories'],
  2: ['steps', 'costs', 'questions', 'worries', 'cancant', 'option', 'dre', 'stories'],
  3: ['cancant', 'worries', 'questions', 'stories', 'steps', 'costs', 'option', 'dre'],
  4: ['option', 'steps', 'dre', 'worries', 'questions', 'costs', 'cancant', 'stories'],
}

function Hub({ where, consented }: { where: number | null; consented: boolean | null }) {
  const { t, go } = useApp()
  const order = topicOrder[where ?? 4]
  const open = (id: string) => {
    if (id === 'steps') go({ name: 'steps' })
    else if (id === 'worries') go({ name: 'worries' })
    else go({ name: 'topic', id: id as TopicId })
  }
  return (
    <Page title={t.hubTitle} sub={t.hubSub}>
      <div className="cards">
        {order.map((id) => (
          <button key={id} className="card" onClick={() => open(id)}>
            <span>{t.topics[id as keyof Strings['topics']]}</span>
            <span aria-hidden="true">›</span>
          </button>
        ))}
      </div>
      {consented !== true && (
        <div className="panel">
          <p>{t.hubCheckin}</p>
          <button className="btn primary" onClick={() => go({ name: 'consent' })}>{t.startCheckin}</button>
        </div>
      )}
      {consented === true && (
        <button className="btn" onClick={() => go({ name: 'next' })}>{t.nextTitle}</button>
      )}
    </Page>
  )
}

function Topic({ id }: { id: TopicId }) {
  const { t } = useApp()
  const title = t.topics[id]
  let body: ReactNode
  switch (id) {
    case 'dre':
      body = t.dreBody.map((p, i) => <p key={i}><Review>{p}</Review></p>)
      break
    case 'option':
      body = (
        <>
          {t.optionBody.map((p, i) => <p key={i}><Review>{p}</Review></p>)}
          <p className="callout">{t.optionFixed}</p>
        </>
      )
      break
    case 'cancant':
      body = t.cancantBody.map((p, i) => <p key={i}><Review>{p}</Review></p>)
      break
    case 'costs':
      body = <ul className="list">{t.costsBody.map((p, i) => <li key={i}><Review kind="nav">{p}</Review></li>)}</ul>
      break
    case 'questions':
      body = (
        <>
          <ol className="list">{t.questionsList.map((p, i) => <li key={i}><Review>{p}</Review></li>)}</ol>
          <button className="btn" onClick={() => window.print()}>{t.questionsShare}</button>
        </>
      )
      break
    case 'stories':
      body = <div className="cards">{[1, 2, 3].map((i) => <div key={i} className="card static">{t.storiesCard}</div>)}</div>
      break
  }
  return (
    <Page title={title}>
      <BackLink />
      {body}
    </Page>
  )
}

// Rough mapping from "Where are you now?" to a step in the timeline.
const hereStep: Record<number, number | null> = { 0: 0, 1: 0, 2: 2, 3: 7, 4: null }

function Steps({ where }: { where: number | null }) {
  const { t } = useApp()
  const [open, setOpen] = useState<number | null>(null)
  const here = where === null ? null : hereStep[where]
  return (
    <Page title={t.stepsTitle} sub={t.stepsSub}>
      <BackLink />
      <ol className="timeline">
        {t.stepNames.map((name, i) => (
          <li key={i} className={`step ${here === i ? 'here' : ''} ${here !== null && i < here ? 'past' : ''}`}>
            <button className="step-head" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
              <span className="dot" aria-hidden="true">{i + 1}</span>
              <span className="step-name">
                <Review>{name}</Review>
                {here === i && <span className="here-badge">{t.youAreHere}</span>}
              </span>
              <span aria-hidden="true">{open === i ? '−' : '+'}</span>
            </button>
            {open === i && (
              <dl className="step-body">
                {t.stepFields.map((f, j) => (
                  <div key={j}>
                    <dt>{f}</dt>
                    <dd><Review kind={j === 5 ? 'nav' : 'clinical'}>[{f}]</Review></dd>
                  </div>
                ))}
              </dl>
            )}
          </li>
        ))}
      </ol>
    </Page>
  )
}

function Worries() {
  const { t } = useApp()
  const [open, setOpen] = useState<number | null>(null)
  return (
    <Page title={t.worriesTitle} sub={t.worriesSub}>
      <BackLink />
      <div className="stack">
        {t.worries.map((w, i) => (
          <div key={i} className="accordion">
            <button aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
              <span>“{w}”</span>
              <span aria-hidden="true">{open === i ? '−' : '+'}</span>
            </button>
            {open === i && (
              <div className="accordion-body">
                <p><Review>{t.worryTrue}</Review></p>
                <p className="muted">{t.askTeam}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </Page>
  )
}

function Consent({ setConsented }: { setConsented: (b: boolean) => void }) {
  const { t, go } = useApp()
  return (
    <Page title={t.consentTitle}>
      <BackLink />
      <div className="panel">
        <p><Review kind="irb">{t.consentSummary}</Review></p>
        <button className="link">{t.consentFull}</button>
      </div>
      <div className="stack">
        <button className="btn primary" onClick={() => { setConsented(true); go({ name: 'q', index: 0 }) }}>{t.consentYes}</button>
        <button className="btn" onClick={() => { setConsented(false); go({ name: 'hub' }) }}>{t.consentNo}</button>
      </div>
    </Page>
  )
}

function Question({ index, answers, setAnswers }: { index: number; answers: Answers; setAnswers: (a: Answers) => void }) {
  const { t, go } = useApp()
  const q = questions[index]
  const opts = t.q[q.optsKey] as string[]
  const value = answers[q.key]
  const partLast = questions.map((x) => x.part).lastIndexOf(q.part)
  const isPartEnd = index === partLast

  const toggle = (i: number) => {
    if (q.multi) {
      const cur = Array.isArray(value) ? value : []
      setAnswers({ ...answers, [q.key]: cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i] })
    } else {
      setAnswers({ ...answers, [q.key]: i })
    }
  }
  const selected = (i: number) => (Array.isArray(value) ? value.includes(i) : value === i)
  const answered = q.optional || (Array.isArray(value) ? value.length > 0 : value !== undefined)
  const nextScreen = (): Screen => (index + 1 < questions.length ? { name: 'q', index: index + 1 } : { name: 'next' })

  return (
    <main className="page">
      <div className="progress" aria-label={t.qPartOf.replace('{n}', String(q.part + 1))}>
        {[0, 1, 2, 3].map((p) => <span key={p} className={p < q.part ? 'done' : p === q.part ? 'now' : ''} />)}
      </div>
      <p className="eyebrow">{t.qPartOf.replace('{n}', String(q.part + 1))} · {t.qParts[q.part]}</p>
      <h1 className="question">
        <Review>{t.q[q.key] as string}</Review>
      </h1>
      {q.optional && <p className="muted small">{t.qOptional}</p>}
      <div className="stack" role={q.multi ? 'group' : 'radiogroup'}>
        {opts.map((o, i) => (
          <button
            key={i}
            role={q.multi ? 'checkbox' : 'radio'}
            aria-checked={selected(i)}
            className={`choice ${selected(i) ? 'selected' : ''} ${q.multi ? 'multi' : ''}`}
            onClick={() => toggle(i)}
          >
            {o}
          </button>
        ))}
      </div>
      {isPartEnd && answered && <p className="muted small">{t.qDone.replace('{n}', String(q.part + 1))}</p>}
      <div className="row">
        <button className="btn" onClick={() => go(index === 0 ? { name: 'consent' } : { name: 'q', index: index - 1 })}>{t.back}</button>
        <button className="btn primary" disabled={!answered} onClick={() => go(nextScreen())}>{t.next}</button>
      </div>
      <button className="link" onClick={() => go({ name: 'hub' })}>{t.qSave}</button>
    </main>
  )
}

function NextSteps({ where, answers }: { where: number | null; answers: Answers }) {
  const { t, go } = useApp()
  const list = t.checklistByWhere[where ?? 4]
  const barrierIdx = (answers.hard as number[] | undefined) ?? []
  const [checked, setChecked] = useState<number[]>([])
  return (
    <Page title={t.nextTitle} sub={t.nextSub}>
      <p className="callout">{t.nextFixed}</p>
      <h2>{t.nextChecklist}</h2>
      <ul className="checklist">
        {list.map((item, i) => (
          <li key={i}>
            <label>
              <input
                type="checkbox"
                checked={checked.includes(i)}
                onChange={() => setChecked(checked.includes(i) ? checked.filter((x) => x !== i) : [...checked, i])}
              />
              <Review>{item}</Review>
            </label>
          </li>
        ))}
      </ul>
      <h2>{t.nextHelp}</h2>
      <div className="cards">
        {(barrierIdx.length ? barrierIdx : [-1]).map((i) => (
          <div key={i} className="card static">
            <Review kind="nav">{i === -1 ? t.helpFallback : t.helpByBarrier[barrierKeys[i]]}</Review>
          </div>
        ))}
      </div>
      <button className="btn primary" onClick={() => go({ name: 'help' })}>{t.nextAsk}</button>
      <button className="btn" onClick={() => go({ name: 'hub' })}>{t.hubTitle}</button>
    </Page>
  )
}

interface HelpRequest { name: string; how: number; lang: number; time: number; msg: number }

function Help({ onSend }: { onSend: (r: HelpRequest) => void }) {
  const { t } = useApp()
  const [r, setR] = useState<HelpRequest>({ name: '', how: 0, lang: 0, time: 0, msg: 0 })
  const seg = (label: string, opts: string[], key: keyof HelpRequest) => (
    <fieldset className="field">
      <legend>{label}</legend>
      <div className="segmented">
        {opts.map((o, i) => (
          <button key={i} type="button" aria-pressed={r[key] === i} className={r[key] === i ? 'on' : ''} onClick={() => setR({ ...r, [key]: i })}>
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  )
  return (
    <Page title={t.helpTitle} sub={t.helpSub}>
      <BackLink />
      <form className="form" onSubmit={(e) => { e.preventDefault(); onSend(r) }}>
        <label className="field">
          <span>{t.helpName}</span>
          <input value={r.name} onChange={(e) => setR({ ...r, name: e.target.value })} placeholder="[Ana]" />
        </label>
        {seg(t.helpHow, t.helpHowOpts, 'how')}
        <label className="field">
          <span>{t.helpContact}</span>
          <input placeholder="[555-0100]" />
        </label>
        {seg(t.helpLang, t.q.langOpts, 'lang')}
        {seg(t.helpTime, t.helpTimeOpts, 'time')}
        {seg(t.helpMsg, t.helpYesNo, 'msg')}
        <button className="btn primary" type="submit">{t.helpSend}</button>
      </form>
    </Page>
  )
}

function Done() {
  const { t, go } = useApp()
  return (
    <Page title={t.doneTitle}>
      <p><Review kind="nav">{t.doneBody}</Review></p>
      <p className="callout"><Review>{t.doneEmergency}</Review></p>
      <button className="btn" onClick={() => go({ name: 'hub' })}>{t.doneLearn}</button>
    </Page>
  )
}

/* ---------- staff screens (English only for now) ---------- */

function StaffSignin() {
  const { go } = useApp()
  return (
    <Page title="Navigator sign in" sub="Mock sign in. Any input works.">
      <form className="form" onSubmit={(e) => { e.preventDefault(); go({ name: 'staffList' }) }}>
        <label className="field"><span>Email</span><input placeholder="navigator@example.org" /></label>
        <label className="field"><span>Password</span><input type="password" placeholder="••••••" /></label>
        <button className="btn primary" type="submit">Sign in</button>
      </form>
    </Page>
  )
}

function StaffNav({ current }: { current: 'list' | 'stats' }) {
  const { go } = useApp()
  return (
    <nav className="tabs">
      <button className={current === 'list' ? 'on' : ''} onClick={() => go({ name: 'staffList' })}>Families</button>
      <button className={current === 'stats' ? 'on' : ''} onClick={() => go({ name: 'staffStats' })}>Study numbers</button>
    </nav>
  )
}

function StaffList({ families }: { families: Family[] }) {
  const { go } = useApp()
  const [status, setStatus] = useState<Status | 'All'>('All')
  const [lang, setLang] = useState<'All' | 'English' | 'Spanish'>('All')
  const shown = families.filter((f) => (status === 'All' || f.status === status) && (lang === 'All' || f.language === lang))
  return (
    <main className="page wide">
      <StaffNav current="list" />
      <h1>Families</h1>
      <p className="sub">Fake data.</p>
      <div className="filters">
        <label>Status <select value={status} onChange={(e) => setStatus(e.target.value as Status | 'All')}>
          <option>All</option>{statuses.map((s) => <option key={s}>{s}</option>)}
        </select></label>
        <label>Language <select value={lang} onChange={(e) => setLang(e.target.value as 'All' | 'English' | 'Spanish')}>
          <option>All</option><option>English</option><option>Spanish</option>
        </select></label>
      </div>
      <ul className="family-list">
        {shown.map((f) => (
          <li key={f.id}>
            <button onClick={() => go({ name: 'staffFamily', id: f.id })}>
              <span className="fam-main">
                <strong>{f.label}</strong>
                <span className="muted small">{f.language} · waiting {f.daysWaiting} {f.daysWaiting === 1 ? 'day' : 'days'}</span>
              </span>
              <span className="chips">{f.barriers.map((b) => <span key={b} className="chip">{b}</span>)}</span>
              <span className={`status s-${f.status.replace(/\s/g, '-').toLowerCase()}`}>{f.status}</span>
            </button>
          </li>
        ))}
        {shown.length === 0 && <li className="muted">No families match.</li>}
      </ul>
    </main>
  )
}

function StaffFamily({ family, update }: { family: Family; update: (f: Family) => void }) {
  const [note, setNote] = useState('')
  return (
    <main className="page wide">
      <BackLink />
      <h1>{family.label}</h1>
      <p className="sub">Fake data.</p>
      <div className="grid2">
        <section className="panel">
          <h2>Answers summary</h2>
          <dl className="kv">
            <dt>Where they are</dt><dd>{strings.en.where[family.where]}</dd>
            <dt>Talked about surgery</dt><dd>{family.talkedAboutSurgery}</dd>
            <dt>Barriers</dt><dd>{family.barriers.length ? family.barriers.join(', ') : 'None reported'}</dd>
          </dl>
        </section>
        <section className="panel">
          <h2>Contact</h2>
          <dl className="kv">
            <dt>Language</dt><dd>{family.language}</dd>
            <dt>Best way</dt><dd>{family.contact}</dd>
            <dt>Best time</dt><dd>{family.bestTime}</dd>
            <dt>Leave a message</dt><dd>{family.leaveMessage ? 'Yes' : 'No'}</dd>
          </dl>
        </section>
      </div>
      <section className="panel">
        <h2>Status</h2>
        <select value={family.status} onChange={(e) => update({ ...family, status: e.target.value as Status })}>
          {statuses.map((s) => <option key={s}>{s}</option>)}
        </select>
      </section>
      <section className="panel">
        <h2>Notes and referral log</h2>
        <ul className="list">{family.notes.map((n, i) => <li key={i}>{n}</li>)}{family.notes.length === 0 && <li className="muted">No notes yet.</li>}</ul>
        <form className="row" onSubmit={(e) => { e.preventDefault(); if (note.trim()) { update({ ...family, notes: [...family.notes, note.trim()] }); setNote('') } }}>
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note" aria-label="Add a note" />
          <button className="btn" type="submit">Add</button>
        </form>
      </section>
    </main>
  )
}

function StaffStats({ families }: { families: Family[] }) {
  const counts = barrierKeys.map((b) => ({ b, n: families.filter((f) => f.barriers.includes(b)).length }))
  const max = Math.max(1, ...counts.map((c) => c.n))
  const funnel = [
    ['Visits', studyNumbers.visits],
    ['Check-ins started', studyNumbers.checkinsStarted],
    ['Check-ins finished', studyNumbers.checkinsFinished],
    ['Asked for help', studyNumbers.helpRequests],
    ['Linked to evaluation', studyNumbers.linkedToEvaluation],
  ] as const
  return (
    <main className="page wide">
      <StaffNav current="stats" />
      <h1>Study numbers</h1>
      <p className="sub">The study's feasibility measures. Fake numbers.</p>
      <section className="panel">
        <h2>From visit to evaluation</h2>
        <div className="bars">
          {funnel.map(([label, n]) => (
            <div key={label} className="bar-row">
              <span className="bar-label">{label}</span>
              <span className="bar-track"><span className="bar" style={{ width: `${(n / studyNumbers.visits) * 100}%` }} /></span>
              <span className="bar-n">{n}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>Barriers reported</h2>
        <div className="bars">
          {counts.map(({ b, n }) => (
            <div key={b} className="bar-row">
              <span className="bar-label">{b}</span>
              <span className="bar-track"><span className="bar alt" style={{ width: `${(n / max) * 100}%` }} /></span>
              <span className="bar-n">{n}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}

/* ---------- shell ---------- */

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [stack, setStack] = useState<Screen[]>([{ name: 'lang' }])
  const [showTags, setShowTags] = useState(false)
  const [where, setWhere] = useState<number | null>(null)
  const [consented, setConsented] = useState<boolean | null>(null)
  const [answers, setAnswers] = useState<Answers>({})
  const [families, setFamilies] = useState<Family[]>(seedFamilies)

  const screen = stack[stack.length - 1]
  const t = strings[lang]
  const isStaff = screen.name.startsWith('staff')

  const ctx = useMemo<Ctx>(() => ({
    t,
    lang,
    showTags,
    go: (s) => { setStack((st) => [...st, s]); window.scrollTo(0, 0) },
    back: () => setStack((st) => (st.length > 1 ? st.slice(0, -1) : st)),
  }), [t, lang, showTags])

  const sendHelp = (r: { name: string; how: number; lang: number; time: number; msg: number }) => {
    const idx = (answers.hard as number[] | undefined) ?? []
    const demo: Family = {
      id: 'demo',
      label: `${r.name || 'Demo family'} (this demo)`,
      language: r.lang === 1 ? 'Spanish' : 'English',
      where: where ?? 4,
      barriers: idx.map((i) => barrierKeys[i]),
      contact: (['Call', 'Text', 'Email'] as const)[r.how],
      bestTime: ['Morning', 'Afternoon', 'Evening'][r.time],
      leaveMessage: r.msg === 0,
      status: 'New',
      daysWaiting: 0,
      talkedAboutSurgery: (['Yes', 'No', 'Not sure'] as const)[(answers.talked as number | undefined) ?? 2],
      notes: [],
    }
    setFamilies((fs) => [demo, ...fs.filter((f) => f.id !== 'demo')])
    ctx.go({ name: 'done' })
  }

  let body: ReactNode
  switch (screen.name) {
    case 'lang': body = <LangScreen setLang={setLang} />; break
    case 'welcome': body = <Welcome />; break
    case 'where': body = <Where where={where} setWhere={setWhere} />; break
    case 'hub': body = <Hub where={where} consented={consented} />; break
    case 'topic': body = <Topic id={screen.id} />; break
    case 'steps': body = <Steps where={where} />; break
    case 'worries': body = <Worries />; break
    case 'consent': body = <Consent setConsented={setConsented} />; break
    case 'q': body = <Question index={screen.index} answers={answers} setAnswers={setAnswers} />; break
    case 'next': body = <NextSteps where={where} answers={answers} />; break
    case 'help': body = <Help onSend={sendHelp} />; break
    case 'done': body = <Done />; break
    case 'staffSignin': body = <StaffSignin />; break
    case 'staffList': body = <StaffList families={families} />; break
    case 'staffFamily': {
      const f = families.find((x) => x.id === screen.id)!
      body = <StaffFamily family={f} update={(nf) => setFamilies((fs) => fs.map((x) => (x.id === nf.id ? nf : x)))} />
      break
    }
    case 'staffStats': body = <StaffStats families={families} />; break
  }

  return (
    <AppCtx.Provider value={ctx}>
      <div className={`app ${isStaff ? 'staff' : ''}`} lang={isStaff ? 'en' : lang}>
        {screen.name !== 'lang' && (
          <header className="top">
            <button className="brand" onClick={() => ctx.go(isStaff ? { name: 'staffList' } : { name: 'hub' })}>
              {isStaff ? 'Navigator view' : <Review>{t.programName}</Review>}
            </button>
            {!isStaff && (
              <div className="top-actions">
                <div className="lang-toggle" role="group" aria-label="Language">
                  <button aria-pressed={lang === 'en'} className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>EN</button>
                  <button aria-pressed={lang === 'es'} className={lang === 'es' ? 'on' : ''} onClick={() => setLang('es')}>ES</button>
                </div>
              </div>
            )}
          </header>
        )}
        {body}
        {!isStaff && screen.name !== 'lang' && screen.name !== 'help' && (
          <button className="talk" onClick={() => ctx.go({ name: 'help' })}>{t.talkToPerson}</button>
        )}
        <footer className="foot">
          <label className="switch">
            <input type="checkbox" checked={showTags} onChange={(e) => setShowTags(e.target.checked)} />
            <span>{t.showTags}</span>
          </label>
          <span className="muted small">{t.prototypeNote}{lang === 'es' && !isStaff ? ` ${t.draftTranslation}` : ''}</span>
          {!isStaff
            ? <button className="link small" onClick={() => ctx.go({ name: 'staffSignin' })}>{t.staff}</button>
            : <button className="link small" onClick={() => ctx.go({ name: 'welcome' })}>Parent view</button>}
        </footer>
      </div>
    </AppCtx.Provider>
  )
}
