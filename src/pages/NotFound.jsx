import { Link } from 'react-router-dom'
import { Sheet } from '../components/ui'
import useTitle from '../lib/useTitle'

export default function NotFound() {
  useTitle('Page not found')
  return (
    <Sheet file="404" right={['File missing', 'Not your fault']}>
      <h1 className="display"><em>404</em> File not found</h1>
      <p className="lead">This page moved or never existed. The courses are still where they should be.</p>
      <div className="actions"><Link className="btn" to="/courses">Browse courses</Link><Link className="btn ghost" to="/">Go home</Link></div>
    </Sheet>
  )
}
