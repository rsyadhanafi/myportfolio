import 'server-only'
import { unstable_cache } from 'next/cache'
import { getPayloadClient } from '@/lib/payload'
import { TALKS_CACHE_TAG } from '@/hooks/invalidatePortfolioCache'

export type TalkItem = {
  id: string
  number: string
  year: string
  type: string
  title: string
  place: string
  photoUrl?: string | null
  photoAlt?: string | null
}

export const getTalksData = unstable_cache(
  async (): Promise<TalkItem[]> => {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'talks',
      overrideAccess: false,
      depth: 1,
      pagination: false,
      sort: ['-year', 'number'],
    })

    return result.docs.map((doc) => {
      const rawPhoto = (doc as { photo?: unknown }).photo
      const photo =
        typeof rawPhoto === 'object' && rawPhoto !== null
          ? (rawPhoto as { url?: string | null; alt?: string | null })
          : null

      return {
        id: String(doc.id),
        number: doc.number,
        year: doc.year,
        type: doc.type,
        title: doc.title,
        place: doc.place,
        photoUrl: photo?.url ?? null,
        photoAlt: photo?.alt ?? null,
      }
    })
  },
  ['portfolio-talks', 'schema-v2'],
  { tags: [TALKS_CACHE_TAG] },
)