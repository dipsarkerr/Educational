import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Badge from '../components/Badge'
import { Sheet, Slash } from '../components/ui'
import { byId, PATHS } from '../data/courses'
import { useStore } from '../lib/store'
import useTitle from '../lib/useTitle'

const QUESTIONS = [
  ['What sounds most like you?', [
    ['I want to catch attackers', 'soc-analyst'], ['I want to break into things, legally', 'pentester'],
    ['I write code and want it to be safe', 'secure-developer'], ['No idea yet', 'total-beginner'],
  ]],
  ['How much do you already know?', [['Nothing at all', 0], ['I know basic networking or Linux', 1], ['I work in IT or write code', 2]]],
  ['How many hours a week can you really give?', [['2 hours', 2], ['5 hours', 5], ['10 hours', 10]]],
]

export default function Start() {
  useTitle('Find your start')
  const { updateProfile, say } = useStore()
  const nav = useNavigate()
  const [answers, setAnswers] = useState([])
  const heading = useRef(null)
  const step = answers.length
  useEffect(() => { heading.current?.focus({ preventScroll: true }) }, [step])

  if (step < QUESTIONS.length) {
    const [q, options] = QUESTIONS[step]
    return (
      <Sheet file={`0${step + 1} / 03`} right={['Find your start', 'Takes 20 seconds']} className="quiz">
        <Slash>Three questions</Slash>
        <h1 className="title huge" ref={heading} tabIndex="-1">{q}</h1>
        <div className="choices">{options.map(([label, v]) => <button key={label} onClick={() => setAnswers([...answers, v])}>{label}</button>)}</div>
        <div className="actions">
          {step > 0 && <button className="textlink" onClick={() => setAnswers(answers.slice(0, -1))}>Back</button>}
          <Link className="textlink" to="/courses">Skip, show me everything</Link>
        </div>
      </Sheet>
    )
  }

  const [goal, skip, perWeek] = answers
  const path = PATHS.find((p) => p.id === goal)
  const steps = path.steps.slice(skip)
  const weeks = Math.max(1, Math.ceil(byId[steps[0]].hours / perWeek))
  const accept = () => {
    try {
      updateProfile({ goal })
      say(`Following: ${path.title}`)
      nav(`/courses/${steps[0]}`)
    } catch (e) { say(e.message) }
  }
  return (
    <Sheet file="Result" right={['Your plan', path.title]} className="quiz">
      <Slash>Start here</Slash>
      <div className="slide-top">
        <div className="art big"><Badge course={byId[steps[0]]} /></div>
        <div>
          <h1 className="title huge" ref={heading} tabIndex="-1">{byId[steps[0]].title}</h1>
          <p className="lead">At {perWeek} hours a week, that is roughly {weeks} {weeks === 1 ? 'week' : 'weeks'}.{skip > 0 && ' We skipped the basics you already know.'}</p>
          <div className="actions"><button className="btn" onClick={accept}>Follow this plan</button><button className="textlink" onClick={() => setAnswers([])}>Start over</button></div>
        </div>
      </div>
      {steps.length > 1 && <><h2>After that</h2><ol className="after">{steps.slice(1).map((s) => <li key={s}><Link to={`/courses/${s}`}>{byId[s].title}</Link> <span className="muted">{byId[s].time}</span></li>)}</ol></>}
    </Sheet>
  )
}
