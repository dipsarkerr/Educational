import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Badge from '../components/Badge'
import { Sheet, Slash } from '../components/ui'
import { byId } from '../data/courses'
import { POSTS } from '../data/content'
import useTitle from '../lib/useTitle'
import NotFound from './NotFound'

const day = (d) => new Date(`${d}T12:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const minutes = (p) => Math.max(1, Math.round(JSON.stringify(p.body).split(/\s+/).length / 200))

export function PostCard({ post }) {
  return (
    <article className="post-card">
      <p className="mono-sub"><b>{post.tag}</b> {day(post.date)}</p>
      <h3><Link to={`/blog/${post.slug}`}>{post.title}</Link></h3>
      <p>{post.intro}</p>
      <p className="muted">{minutes(post)} min read</p>
    </article>
  )
}

export function Blog() {
  useTitle('Blog')
  const [tag, setTag] = useState('')
  const shown = POSTS.filter((p) => !tag || p.tag === tag)
  return (
    <Sheet file={`${shown.length} posts`} right={['Blog', 'Short reads, no filler']}>
      <Slash>Blog</Slash>
      <h1 className="title huge">Read before you enrol</h1>
      <div className="tabs" role="group" aria-label="Topic">
        {['', ...new Set(POSTS.map((p) => p.tag))].map((t) => <button key={t} aria-pressed={tag === t} onClick={() => setTag(t)}>{t || 'Everything'}</button>)}
      </div>
      <div className="posts">{shown.map((p) => <PostCard key={p.slug} post={p} />)}</div>
    </Sheet>
  )
}

export function Post() {
  const { slug } = useParams()
  const post = POSTS.find((p) => p.slug === slug)
  useTitle(post?.title)
  if (!post) return <NotFound />
  const more = POSTS.filter((p) => p.slug !== slug).slice(0, 3)
  return (
    <>
      <Sheet file={post.tag} right={[day(post.date), `${minutes(post)} min read`]}>
        <article className="post">
          <h1 className="title huge">{post.title}</h1>
          <p className="lead">{post.intro}</p>
          <div className="post-body">
            {post.body.map(([type, v], i) => type === 'h' ? <h2 key={i}>{v}</h2>
              : type === 'l' ? <ul key={i} className="ticks">{v.map((x) => <li key={x}>{x}</li>)}</ul>
              : type === 'c' ? <div key={i} className="post-courses">{v.map((id) => <Link key={id} to={`/courses/${id}`}><span className="art"><Badge course={byId[id]} /></span><strong>{byId[id].title}</strong><span className="mono-sub">{byId[id].short}, {byId[id].time}</span></Link>)}</div>
              : <p key={i}>{v}</p>)}
            {post.source && <p className="muted">Source: <a href={post.source[1]} target="_blank" rel="noreferrer">{post.source[0]}</a></p>}
          </div>
          <Link className="btn ghost" to="/blog">All posts</Link>
        </article>
      </Sheet>
      <Sheet><h2 className="title">Keep reading</h2><div className="posts">{more.map((p) => <PostCard key={p.slug} post={p} />)}</div></Sheet>
    </>
  )
}
