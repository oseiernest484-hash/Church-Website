import { Link } from 'react-router-dom'
import seo from '../data/seo.json'
import { usePageMeta } from '../hooks'
import { currentLesson, sabbathSchool } from '../utils/sabbathSchool'
import { LessonCard } from '../components/LessonCard'
import { Heading, PageHeader, Section } from '../components/ui'

export default function SabbathSchool() {
  usePageMeta(...(seo['/sabbath-school'] as [string, string]))
  const now = currentLesson()
  const { year, quarters, thisWeekUrl } = sabbathSchool
  return (
    <>
      <PageHeader title={`Sabbath School ${year}`} intro="Study the lesson during the week, then join a class every Sabbath from 9:00 am to 10:30 am." photo="menInWorship" />
      <Section labelledBy="this-week">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 id="this-week" className="mb-5 text-3xl sm:text-4xl">This week’s lesson</h2>
            {now ? <LessonCard lesson={now} current /> : <p className="text-lg">See this week’s lesson on the <a className="link" href={thisWeekUrl} target="_blank" rel="noreferrer">official Adult Bible Study Guide website</a>.</p>}
          </div>
          <div className="text-lg">
            <h2 className="text-3xl">How to study</h2>
            <ol className="mt-4 list-decimal space-y-2 pl-6 marker:font-bold marker:text-gold-700">
              <li>Read a part of the lesson each day, from Sabbath afternoon to Friday.</li>
              <li>Open the Bible passages here, in English or Asante Twi.</li>
              <li>Learn the memory verse.</li>
              <li>Bring your questions to class on Sabbath.</li>
            </ol>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link className="btn btn-green" to="/online-bible">Open the Online Bible</Link>
              <Link className="btn btn-line" to="/ministries/sabbath-school">Our Sabbath School</Link>
            </div>
            <p className="mt-6 text-base text-muted">“Read the lesson” opens the free official website of the Adult Bible Study Guide. The guide is © {year} General Conference of Seventh-day Adventists.</p>
          </div>
        </div>
      </Section>
      {quarters.map((q, i) => (
        <Section key={q.title} tone={i % 2 ? 'white' : 'mist'} labelledBy={`q${i}`}>
          <Heading id={`q${i}`} title={q.title} intro={`${q.months}. Written by ${q.by}.`} />
          {q.lessons.length > 0
            ? <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{q.lessons.map((l) => <li key={l.number}><LessonCard lesson={l} current={l === now} className="h-full" /></li>)}</ul>
            : <p className="text-lg">The lessons for this quarter will be listed before it begins.</p>}
        </Section>
      ))}
    </>
  )
}
