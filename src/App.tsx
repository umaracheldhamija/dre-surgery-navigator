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
type AnyTopic = keyof Strings['topics']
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

/* ---------- icons and pictures ---------- */

const iconPaths: Record<string, ReactNode> = {
  book: <><path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5z" /><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5-.7 1.5-1.5z" /></>,
  compass: <><circle cx="12" cy="12" r="8.5" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></>,
  path: <><circle cx="6" cy="18" r="2" /><circle cx="18" cy="6" r="2" /><path d="M8 18h5a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h5" /></>,
  scale: <><path d="M12 4v16M7 20h10M5 8h14" /><path d="m5 8-2.5 6a3 3 0 0 0 5 0zM19 8l-2.5 6a3 3 0 0 0 5 0z" /></>,
  heart: <path d="M12 20s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z" />,
  wallet: <><rect x="3.5" y="6" width="17" height="13" rx="2.5" /><path d="M3.5 10h17M16 14.5h1.5" /></>,
  chat: <><path d="M5 5h14a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 16h-8l-4 3.5V16H5a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 5 5z" /><path d="M8 9.5h8M8 12.5h5" /></>,
  people: <><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9.5" r="2.3" /><path d="M3.5 19c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5M15 14.2c2.6-.3 4.8 1.2 5.5 4.3" /></>,
  phone: <path d="M7 3.5h2.5l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5V17a2.5 2.5 0 0 1-2.5 2.5A15.5 15.5 0 0 1 4.5 6 2.5 2.5 0 0 1 7 3.5z" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  back: <path d="M19 12H5m5-5-5 5 5 5" />,
  car: <><path d="M5 16V12l2-5h10l2 5v4z" /><circle cx="8" cy="16.5" r="1.8" /><circle cx="16" cy="16.5" r="1.8" /></>,
  bed: <><path d="M3.5 18V7M3.5 14h17v4M20.5 14v-2.5a3 3 0 0 0-3-3H11V14" /><circle cx="7.5" cy="11" r="1.8" /></>,
  globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.5 2.6 2.5 14.4 0 17M12 3.5c-2.5 2.6-2.5 14.4 0 17" /></>,
  letter: <><rect x="4" y="5.5" width="16" height="13" rx="2" /><path d="m4.5 7 7.5 6 7.5-6" /></>,
  shield: <path d="M12 3.5 19 6v5.5c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6z" />,
  calendar: <><rect x="4" y="5.5" width="16" height="14" rx="2" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></>,
  printer: <><path d="M7 9V4h10v5" /><rect x="4" y="9" width="16" height="7" rx="2" /><path d="M7 14h10v6H7z" /></>,
}
function Icon({ name, size = 22 }: { name: string; size?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {iconPaths[name]}
    </svg>
  )
}

const topicIcon: Record<AnyTopic, string> = {
  dre: 'book', option: 'compass', steps: 'path', cancant: 'scale', worries: 'heart', costs: 'wallet', questions: 'chat', stories: 'people',
}
const topicTone: Record<AnyTopic, string> = {
  dre: 'sage', option: 'sun', steps: 'sage', cancant: 'sky', worries: 'blush', costs: 'sun', questions: 'sky', stories: 'blush',
}
const barrierIcon: Record<string, string> = {
  Insurance: 'shield', 'Getting to appointments': 'car', Distance: 'bed', Language: 'globe',
  'Understanding medical information': 'chat', 'Coordinating appointments': 'calendar', 'Time off work': 'letter', 'Something else': 'people',
}
const costIcons = ['shield', 'car', 'bed', 'globe', 'letter']

/** A parent and child holding hands on a path toward a small house. Flat shapes only. */
function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 360 200" aria-hidden="true">
      <rect width="360" height="200" rx="24" className="art-sky" />
      <circle cx="288" cy="50" r="24" className="art-sun" />
      <path d="M0 142c60-26 120-30 180-18s120 8 180-14v90H0z" className="art-hill-back" />
      <path d="M0 166c70-22 150-18 220-6s100 4 140-6v46H0z" className="art-hill" />
      <path d="M120 200c14-16 40-22 72-24s58-10 74-28 22-22 34-26" className="art-path" />
      <g transform="translate(284 92)">
        <path d="M0 16 16 3l16 13v20H0z" className="art-house" />
        <rect x="12" y="23" width="8" height="13" rx="1.5" className="art-door" />
      </g>
      <circle cx="168" cy="111" r="11" className="art-hair" />
      <circle cx="168" cy="114" r="9" className="art-skin-a" />
      <path d="M159 112c1-8 17-9 18-1-5-4-13-4-18 1z" className="art-hair" />
      <path d="M154 186c0-30 6-58 14-58s14 28 14 58z" className="art-coat" />
      <path d="M178 140c6 6 10 12 13 20" className="art-arm" />
      <circle cx="203" cy="145" r="8.5" className="art-hair" />
      <circle cx="203" cy="148" r="7" className="art-skin-b" />
      <path d="M196 147c1-7 13-8 14-1-4-3-10-3-14 1z" className="art-hair" />
      <path d="M194 186c0-18 4-30 9-30s9 12 9 30z" className="art-shirt" />
      <path d="M197 166c-2-2-4-4-6-6" className="art-arm art-arm-b" />
      <g className="art-leaves">
        <path d="M44 152c-2-14 6-24 14-26 0 12-6 22-14 26z" />
        <path d="M60 158c0-10 8-16 14-16-2 9-8 15-14 16z" />
        <path d="M330 166c-2-12 4-20 12-22 0 10-5 18-12 22z" />
      </g>
    </svg>
  )
}

function DoneArt() {
  return (
    <svg className="done-art" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="56" className="art-sky" />
      <circle cx="60" cy="60" r="34" className="art-check-bg" />
      <path d="m44 61 11 11 22-24" className="art-check" />
    </svg>
  )
}

/* ---------- small building blocks ---------- */

type TagKind = 'clinical' | 'nav' | 'irb'

/**
 * Wraps text that someone other than the designer must write or approve.
 * A string in [square brackets] is drawn as a labeled empty box, so it reads as
 * "to be written" instead of as a broken page.
 */
function Review({ kind = 'clinical', children }: { kind?: TagKind; children: ReactNode }) {
  const { t, showTags } = useApp()
  const label = kind === 'clinical' ? t.reviewTag : kind === 'nav' ? t.navTag : t.irbTag
  const ph = typeof children === 'string' ? /^\[([\s\S]*)\]$/.exec(children) : null
  if (ph) {
    return (
      <span className={`ph ph-${kind}`}>
        <span className="ph-label">{t.phLabel[kind]}</span>
        <span className="ph-text">{ph[1]}</span>
      </span>
    )
  }
  return (
    <span className={showTags ? `review review-${kind}` : undefined}>
      {children}
      {showTags && <span className="tag">{label}</span>}
    </span>
  )
}

function Page({ title, eyebrow, sub, children, back = true }: { title: string; eyebrow?: string; sub?: ReactNode; children: ReactNode; back?: boolean }) {
  return (
    <main className="page">
      {back && <BackLink />}
      <header className="page-head">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {sub && <p className="sub">{sub}</p>}
      </header>
      {children}
    </main>
  )
}

function BackLink() {
  const { t, back } = useApp()
  return (
    <button className="back" onClick={back}>
      <Icon name="back" size={18} /> {t.back}
    </button>
  )
}

/* ---------- parent screens ---------- */

function LangScreen({ setLang }: { setLang: (l: Lang) => void }) {
  const { go } = useApp()
  return (
    <main className="page center lang-screen">
      <div className="logo-big" aria-hidden="true"><Icon name="path" size={34} /></div>
      <p className="wordmark" translate="no">Camino</p>
      <h1>{strings.en.langTitle}</h1>
      <p className="sub" lang="es">{strings.en.langSub}</p>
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
    <main className="page welcome">
      <HeroArt />
      <header className="page-head">
        <p className="eyebrow">{t.welcomeEyebrow}</p>
        <h1 className="display">{t.welcomeTitle}</h1>
        <p className="sub">{t.welcomeBody}</p>
      </header>
      <ul className="points">
        {t.welcomePoints.map((p, i) => (
          <li key={i}><span className="tick"><Icon name="check" size={16} /></span>{i === 3 ? <Review kind="nav">{p}</Review> : p}</li>
        ))}
      </ul>
      <div className="stack">
        <button className="btn primary" onClick={() => go({ name: 'where' })}>{t.learnFirst} <Icon name="arrow" size={18} /></button>
        <button className="btn ghost" onClick={() => go({ name: 'consent' })}>
          <span>{t.startCheckin}</span><span className="btn-meta">{t.checkinTime}</span>
        </button>
      </div>
    </main>
  )
}

function Where({ where, setWhere }: { where: number | null; setWhere: (n: number) => void }) {
  const { t, go } = useApp()
  return (
    <Page title={t.whereTitle} sub={t.whereHelper}>
      <div className="stack" role="radiogroup" aria-label={t.whereTitle}>
        {t.where.map((w, i) => (
          <button
            key={i}
            role="radio"
            aria-checked={where === i}
            className={`choice radio ${where === i ? 'selected' : ''}`}
            onClick={() => setWhere(i)}
          >
            <span className="mark" aria-hidden="true" />
            <span>{w}</span>
          </button>
        ))}
      </div>
      <button className="btn primary" disabled={where === null} onClick={() => go({ name: 'hub' })}>{t.continue} <Icon name="arrow" size={18} /></button>
    </Page>
  )
}

// Which topics to show first, by "Where are you now?" answer.
const topicOrder: Record<number, AnyTopic[]> = {
  0: ['dre', 'option', 'worries', 'steps', 'costs', 'questions', 'cancant', 'stories'],
  1: ['steps', 'option', 'worries', 'costs', 'questions', 'cancant', 'dre', 'stories'],
  2: ['steps', 'costs', 'questions', 'worries', 'cancant', 'option', 'dre', 'stories'],
  3: ['cancant', 'worries', 'questions', 'stories', 'steps', 'costs', 'option', 'dre'],
  4: ['option', 'steps', 'dre', 'worries', 'questions', 'costs', 'cancant', 'stories'],
}

function Hub({ where, consented, read }: { where: number | null; consented: boolean | null; read: Set<string> }) {
  const { t, go } = useApp()
  const order = topicOrder[where ?? 4]
  const open = (id: AnyTopic) => {
    if (id === 'steps') go({ name: 'steps' })
    else if (id === 'worries') go({ name: 'worries' })
    else go({ name: 'topic', id: id as TopicId })
  }
  const readCount = order.filter((id) => read.has(id)).length
  return (
    <main className="page">
      <header className="page-head">
        <p className="eyebrow">{t.hubEyebrow}</p>
        <h1>{t.hubTitle}</h1>
        <p className="sub">{t.hubSub}</p>
      </header>
      <div className="meter" aria-label={t.hubProgress.replace('{n}', String(readCount)).replace('{total}', String(order.length))}>
        <span className="meter-track"><span className="meter-fill" style={{ width: `${(readCount / order.length) * 100}%` }} /></span>
        <span className="small muted">{t.hubProgress.replace('{n}', String(readCount)).replace('{total}', String(order.length))}</span>
      </div>
      <div className="cards">
        {order.map((id, i) => (
          <button key={id} className={`topic ${read.has(id) ? 'is-read' : ''}`} onClick={() => open(id)}>
            <span className={`topic-icon tone-${topicTone[id]}`}><Icon name={topicIcon[id]} /></span>
            <span className="topic-text">
              <span className="topic-title">{t.topics[id]}</span>
              <span className="topic-blurb">{t.topicBlurbs[id]}</span>
            </span>
            {read.has(id)
              ? <span className="badge read"><Icon name="check" size={14} /> {t.hubRead}</span>
              : i < 2 ? <span className="badge">{t.hubSuggested}</span> : <span className="chev" aria-hidden="true">›</span>}
          </button>
        ))}
      </div>
      {consented !== true ? (
        <section className="invite">
          <h2>{t.hubCheckinTitle}</h2>
          <p>{t.hubCheckinBody}</p>
          <button className="btn primary" onClick={() => go({ name: 'consent' })}>
            <span>{t.startCheckin}</span><span className="btn-meta light">{t.checkinTime}</span>
          </button>
        </section>
      ) : (
        <button className="btn primary" onClick={() => go({ name: 'next' })}>{t.hubNextReady} <Icon name="arrow" size={18} /></button>
      )}
    </main>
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
          <p className="callout"><Review>{t.optionFixed}</Review></p>
        </>
      )
      break
    case 'cancant':
      body = t.cancantBody.map((p, i) => <p key={i}><Review>{p}</Review></p>)
      break
    case 'costs':
      body = (
        <div className="cards">
          {t.costsItems.map((c, i) => (
            <div key={i} className="help-card">
              <span className={`topic-icon tone-${i % 2 ? 'sky' : 'sun'}`}><Icon name={costIcons[i]} /></span>
              <div className="help-text"><h3>{c.title}</h3><Review kind="nav">{c.ph}</Review></div>
            </div>
          ))}
        </div>
      )
      break
    case 'questions':
      body = (
        <>
          <p>{t.questionsIntro}</p>
          <ol className="qlist">{t.questionsList.map((p, i) => <li key={i}><span className="qnum">{i + 1}</span><Review>{p}</Review></li>)}</ol>
          <button className="btn ghost" onClick={() => window.print()}><Icon name="printer" size={18} /> {t.questionsShare}</button>
        </>
      )
      break
    case 'stories':
      body = (
        <>
          <p>{t.storiesIntro}</p>
          <div className="cards">{[0, 1].map((i) => (
            <figure key={i} className="story">
              <span className="story-mark" aria-hidden="true">“</span>
              <Review kind="nav">{t.storiesCard}</Review>
            </figure>
          ))}</div>
        </>
      )
      break
  }
  return (
    <Page title={title}>
      <div className="prose">{body}</div>
    </Page>
  )
}

// Rough mapping from "Where are you now?" to a step in the timeline.
const hereStep: Record<number, number | null> = { 0: 0, 1: 0, 2: 2, 3: 7, 4: null }

function Steps({ where }: { where: number | null }) {
  const { t } = useApp()
  const here = where === null ? null : hereStep[where]
  const [open, setOpen] = useState<number | null>(here)
  return (
    <Page title={t.stepsTitle} sub={t.stepsSub}>
      <ol className="timeline">
        {t.stepNames.map((name, i) => (
          <li key={i} className={`step ${here === i ? 'here' : ''} ${here !== null && i < here ? 'past' : ''}`}>
            <button className="step-head" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
              <span className="dot" aria-hidden="true">{here !== null && i < here ? <Icon name="check" size={16} /> : i + 1}</span>
              <span className="step-name">
                {here === i && <span className="here-badge">{t.youAreHere}</span>}
                <Review>{name}</Review>
              </span>
              <span className="plus" aria-hidden="true">{open === i ? '−' : '+'}</span>
            </button>
            {open === i && (
              <div className="step-body">
                <Review>{t.stepDetailsPh}</Review>
                <Review kind="nav">{t.stepHelpPh}</Review>
              </div>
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
      <div className="stack">
        {t.worries.map((w, i) => (
          <div key={i} className={`accordion ${open === i ? 'open' : ''}`}>
            <button aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
              <span className="worry">“{w}”</span>
              <span className="plus" aria-hidden="true">{open === i ? '−' : '+'}</span>
            </button>
            {open === i && (
              <div className="accordion-body">
                <Review>{t.worryTrue}</Review>
                <p className="muted small">{t.askTeam}</p>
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
    <Page title={t.consentTitle} sub={t.consentLead}>
      <div className="panel">
        <Review kind="irb">{t.consentSummary}</Review>
        <button className="link">{t.consentFull}</button>
      </div>
      <div className="stack">
        <button className="btn primary" onClick={() => { setConsented(true); go({ name: 'q', index: 0 }) }}>{t.consentYes}</button>
        <button className="btn ghost" onClick={() => { setConsented(false); go({ name: 'hub' }) }}>{t.consentNo}</button>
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
  const partLabel = t.qPartOf.replace('{n}', String(q.part + 1))

  return (
    <main className="page">
      <div className="progress" aria-label={partLabel}>
        {[0, 1, 2, 3].map((p) => <span key={p} className={p < q.part ? 'done' : p === q.part ? 'now' : ''} />)}
      </div>
      <header className="page-head">
        <p className="eyebrow">{partLabel} · {t.qParts[q.part]}</p>
        <h1 className="question"><Review kind="irb">{t.q[q.key] as string}</Review></h1>
        {q.multi && <p className="sub small">{t.qMultiHint}</p>}
        {q.optional && <p className="sub small">{t.qOptional}</p>}
      </header>
      <div className="stack" role={q.multi ? 'group' : 'radiogroup'}>
        {opts.map((o, i) => (
          <button
            key={i}
            role={q.multi ? 'checkbox' : 'radio'}
            aria-checked={selected(i)}
            className={`choice ${q.multi ? 'checkbox' : 'radio'} ${selected(i) ? 'selected' : ''}`}
            onClick={() => toggle(i)}
          >
            <span className="mark" aria-hidden="true">{q.multi && selected(i) && <Icon name="check" size={14} />}</span>
            <span>{o}</span>
          </button>
        ))}
      </div>
      {isPartEnd && answered && <p className="cheer"><Icon name="check" size={16} /> {t.qDone.replace('{n}', String(q.part + 1))}</p>}
      <div className="row">
        <button className="btn ghost" onClick={() => go(index === 0 ? { name: 'consent' } : { name: 'q', index: index - 1 })}>{t.back}</button>
        <button className="btn primary" disabled={!answered} onClick={() => go(nextScreen())}>{t.next}</button>
      </div>
      <button className="link center-link" onClick={() => go({ name: 'hub' })}>{t.qSave}</button>
    </main>
  )
}

function NextSteps({ where, answers }: { where: number | null; answers: Answers }) {
  const { t, go } = useApp()
  const list = t.checklistByWhere[where ?? 4]
  const barrierIdx = (answers.hard as number[] | undefined) ?? []
  const [checked, setChecked] = useState<number[]>([])
  const helps = barrierIdx.length ? barrierIdx.map((i) => ({ key: barrierKeys[i], ...t.helpByBarrier[barrierKeys[i]] })) : [{ key: 'Something else', ...t.helpFallback }]
  return (
    <Page title={t.nextTitle} eyebrow={t.nextEyebrow} back={false}>
      <p className="callout">{t.nextFixed}</p>
      <h2>{t.nextChecklist}</h2>
      <ul className="checklist">
        {list.map((item, i) => (
          <li key={i}>
            <label className={checked.includes(i) ? 'on' : ''}>
              <input
                type="checkbox"
                checked={checked.includes(i)}
                onChange={() => setChecked(checked.includes(i) ? checked.filter((x) => x !== i) : [...checked, i])}
              />
              <span className="box" aria-hidden="true"><Icon name="check" size={14} /></span>
              <Review>{item}</Review>
            </label>
          </li>
        ))}
      </ul>
      <h2>{t.nextHelp}</h2>
      <div className="cards">
        {helps.map((h) => (
          <div key={h.key} className="help-card">
            <span className="topic-icon tone-sun"><Icon name={barrierIcon[h.key] ?? 'people'} /></span>
            <div className="help-text"><h3>{h.title}</h3><Review kind="nav">{h.ph}</Review></div>
          </div>
        ))}
      </div>
      <div className="stack">
        <button className="btn primary" onClick={() => go({ name: 'help' })}><Icon name="phone" size={18} /> {t.nextAsk}</button>
        <button className="btn ghost" onClick={() => go({ name: 'hub' })}>{t.nextBackHub}</button>
      </div>
    </Page>
  )
}

interface HelpRequest { name: string; how: number; lang: number; time: number; msg: number }

function Help({ onSend }: { onSend: (r: HelpRequest) => void }) {
  const { t, lang } = useApp()
  const [r, setR] = useState<HelpRequest>({ name: '', how: 0, lang: lang === 'es' ? 1 : 0, time: 0, msg: 0 })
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
      <p className="demo-note">{t.helpDemo}</p>
      <form className="form" onSubmit={(e) => { e.preventDefault(); onSend(r) }}>
        <label className="field">
          <span>{t.helpName}</span>
          <input value={r.name} onChange={(e) => setR({ ...r, name: e.target.value })} name="firstName" placeholder={t.helpNamePh} autoComplete="given-name" />
        </label>
        {seg(t.helpHow, t.helpHowOpts, 'how')}
        <label className="field">
          <span>{t.helpContact}</span>
          <input name="contact" placeholder={t.helpContactPh} autoComplete="tel" />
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
    <main className="page center-ish">
      <DoneArt />
      <h1>{t.doneTitle}</h1>
      <Review kind="nav">{t.doneBody}</Review>
      <Review>{t.doneEmergency}</Review>
      <button className="btn ghost" onClick={() => go({ name: 'hub' })}>{t.doneLearn}</button>
    </main>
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
  const [read, setRead] = useState<Set<string>>(new Set())

  const screen = stack[stack.length - 1]
  const t = strings[lang]
  const isStaff = screen.name.startsWith('staff')

  const ctx = useMemo<Ctx>(() => ({
    t,
    lang,
    showTags,
    go: (s) => {
      setStack((st) => [...st, s])
      const id = s.name === 'topic' ? s.id : s.name === 'steps' || s.name === 'worries' ? s.name : null
      if (id) setRead((r) => new Set(r).add(id))
      window.scrollTo(0, 0)
    },
    back: () => { setStack((st) => (st.length > 1 ? st.slice(0, -1) : st)); window.scrollTo(0, 0) },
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
    case 'hub': body = <Hub where={where} consented={consented} read={read} />; break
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

  const showTalk = !isStaff && !['lang', 'help', 'done', 'q', 'consent'].includes(screen.name)

  return (
    <AppCtx.Provider value={ctx}>
      <div className={`app ${isStaff ? 'staff' : ''} ${showTags ? 'tags-on' : ''}`} lang={isStaff ? 'en' : lang}>
        {screen.name !== 'lang' && (
          <header className="top">
            <button className="brand" onClick={() => ctx.go(isStaff ? { name: 'staffList' } : { name: 'hub' })}>
              <span className="logo" aria-hidden="true"><Icon name="path" size={18} /></span>
              <span className="brand-text">
                <span className="brand-name" translate="no">{isStaff ? 'Camino' : t.programName}</span>
                <span className="brand-tag">{isStaff ? 'Navigator view' : t.programTag}</span>
              </span>
            </button>
            {!isStaff && (
              <div className="lang-toggle" role="group" aria-label="Language">
                <button aria-pressed={lang === 'en'} className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>EN</button>
                <button aria-pressed={lang === 'es'} className={lang === 'es' ? 'on' : ''} onClick={() => setLang('es')}>ES</button>
              </div>
            )}
          </header>
        )}
        {body}
        {showTalk && (
          <button className="talk" onClick={() => ctx.go({ name: 'help' })}><Icon name="phone" size={18} /> {t.talkToPerson}</button>
        )}
        <footer className="foot">
          <span className="proto-chip">Prototype</span>
          <span className="muted small foot-note">{t.prototypeNote}{lang === 'es' && !isStaff ? ` ${t.draftTranslation}` : ''}</span>
          <label className="switch small">
            <input type="checkbox" checked={showTags} onChange={(e) => setShowTags(e.target.checked)} />
            <span>{t.showTags}</span>
          </label>
          {!isStaff
            ? <button className="link small" onClick={() => ctx.go({ name: 'staffSignin' })}>{t.staff}</button>
            : <button className="link small" onClick={() => ctx.go({ name: 'welcome' })}>Parent view</button>}
        </footer>
      </div>
    </AppCtx.Provider>
  )
}
