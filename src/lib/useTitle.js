import { useEffect } from 'react'
import { SITE } from '../data/content'

export default function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE.name}` : `${SITE.name} | Free cybersecurity courses`
  }, [title])
}
