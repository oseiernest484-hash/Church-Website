/** Shared content types. Every record in src/data follows one of these shapes. */

export type Status = 'published' | 'draft' | 'archived'

export interface BaseRecord {
  id: string
  slug: string
  status: Status
  /** Marks demonstration content. Remove it when the record is real and approved. */
  isSample?: boolean
}

export type PhotoId = string

export interface Photo {
  /** An Unsplash image address, or a path inside /public such as "photos/choir.jpg". */
  src: string
  alt: string
  /** Photographer and source page, shown as the credit. */
  by?: string
  page?: string
  /** CSS object-position, to keep faces in view when cropped. */
  focus?: string
}

export type Media =
  | { type: 'none' }
  | { type: 'youtube'; videoId: string }
  | { type: 'video'; src: string; poster?: string }
  | { type: 'audio'; src: string }

export interface Ministry extends BaseRecord {
  name: string
  photo: PhotoId
  icon: string
  summary: string
  purpose: string
  activities: string[]
  /** Extra paragraphs under Purpose. */
  about?: string[]
  photos?: PhotoId[]
  videos?: { id: string; title: string }[]
  /** The slug of the ministry that this group belongs to. */
  parent?: string
  leader: string | null
  contact: string | null
  meets: string | null
  /** Paragraphs are separated by an empty line. */
  announcement: string | null
  announcementTitle?: string | null
  announcementBy?: string | null
  announcementRole?: string | null
}

export interface Sermon extends BaseRecord {
  title: string
  speaker: string | null
  /** Official designation or ministry of the speaker. */
  speakerRole?: string | null
  date: string
  bibleText: string | null
  /** Groups recordings that belong together. */
  playlist?: string | null
  duration?: string | null
  category: string
  photo: PhotoId
  description: string
  media: Media
  featured?: boolean
}

export interface Choral extends BaseRecord {
  title: string
  performer: string
  composer: string | null
  arranger?: string | null
  /** Who wrote the words. */
  author?: string | null
  language?: string | null
  /** The hymn whose words belong to this music. They are shown and searched. */
  hymn?: number | null
  /** Files inside /public. Only publish music that the church may share. */
  sheetMusic?: string | null
  download?: string | null
  category: string
  photo: PhotoId
  date: string
  description: string
  media: Media
  duration: string | null
  featured?: boolean
}

export interface ChurchEvent extends BaseRecord {
  title: string
  date: string
  /** For weekly programmes: 0 is Sunday and 6 is Saturday. Their date is "weekly:6". */
  weekday?: number
  startTime: string | null
  endTime: string | null
  venue: string | null
  category: string
  photo: PhotoId
  description: string
  details: string
}

export interface NewsArticle extends BaseRecord {
  headline: string
  date: string
  category: string
  photo: PhotoId
  author: string
  excerpt: string
  body: string[]
}

export interface GalleryImage extends BaseRecord {
  photo: PhotoId
  caption: string
  category: string
  album?: string
  /** A video on the church's YouTube channel. */
  videoId?: string
}

export interface Collections {
  ministries: Ministry
  sermons: Sermon
  chorals: Choral
  events: ChurchEvent
  news: NewsArticle
  gallery: GalleryImage
}
export type CollectionName = keyof Collections

export interface HymnDetail {
  author: string
  year: string
  verses: string[][]
  refrain?: string[]
  audio?: string
  tune?: string
  notes?: string
}
export interface Hymn {
  number: number
  title: string
  section: string
  theme: string
  detail?: HymnDetail
}

export type BibleVersion = 'kjv' | 'twi' | 'bsb' | 'asv' | 'ylt'
export interface BibleBook {
  name: string
  /** Asante Twi name. */
  twi: string
  slug: string
  testament: 'old' | 'new'
  chapters: number
}
export interface BibleBookText {
  chapters: string[][]
  titles?: Record<string, string>
}
