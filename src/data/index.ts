import siteJson from './site.json'
import photosJson from './photos.json'
import leadershipJson from './leadership.json'
import versesJson from './dailyVerses.json'
import beliefsJson from './beliefs.json'
import type { Photo } from '../types'

type Nullable = string | null

export interface Site {
  isPreview: boolean
  name: string
  shortName: string
  slogan: string
  locality: string
  description: string
  coordinatesForSunset: { latitude: number; longitude: number; label: string }
  pastor: { name: Nullable; title: Nullable; photo: Nullable; message: Nullable }
  contact: Record<
    'address' | 'digitalAddress' | 'phone' | 'whatsapp' | 'email' | 'prayerEmail' | 'officeHours' | 'mapUrl',
    Nullable
  >
  social: Record<string, Nullable>
  services: { name: string; day: Nullable; time: Nullable; description: string }[]
  leadership: { role: string; name: Nullable; about: string }[]
  conference: string
  district: string
  youtubeChannelId: string
  live: { day: number; from: number; to: number; schedule: { title: string; when: string; text: string }[] }
  milestones: string[][]
  giving: { method: Nullable; phone: Nullable; accountName: Nullable }
  privacyContact: { name: string; role: string; phone: string; email: string }
  parking: Nullable
  accessibility: Nullable
  /** Spoken in our services. */
  languages: Nullable
  history: Nullable
  mission: Nullable
  vision: Nullable
  choir: { name: Nullable; rehearsalDay: Nullable; rehearsalTime: Nullable; leader: Nullable }
}

export const site = siteJson as Site
/** Only the accounts the church has. Empty ones in site.json are not shown. */
export const socialLinks = Object.entries(site.social).filter((e): e is [string, string] => !!e[1])
export interface Team { name: string; /** Ministry pages that show this team. */ ministries: string[]; officers: { role: string; name: string }[] }
/** Set "proposed" to false in leadership.json once the church has approved the list. */
export const leadership = leadershipJson as { year: string; proposed: boolean; elders: string[]; board: string[]; groups: { title: string; teams: Team[] }[] }
export const leadershipNote = leadership.proposed ? `From the church’s proposed leadership list for ${leadership.year}.` : `Church leaders for ${leadership.year}.`
export const photos = photosJson as Record<string, Photo>
export const dailyVerses = versesJson
export const beliefs = beliefsJson

export const navigation = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/ministries', label: 'Ministries' },
  { to: '/sermons', label: 'Sermons' },
  { to: '/live', label: 'Live' },
  { to: '/online-bible', label: 'Online Bible' },
  { to: '/hymns', label: 'SDA Hymns' },
  { to: '/chorals', label: 'Chorals' },
  { to: '/events', label: 'Events' },
  { to: '/news', label: 'News' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/prayer-requests', label: 'Prayer' },
  { to: '/contact', label: 'Contact' },
]

/** The desktop menu bar is full, so these are in the header, the phone menu and the footer. */
export const extraPages = [{ to: '/sabbath-school', label: 'Sabbath School' }, { to: '/giving', label: 'Giving' }]

export const categories = {
  sermons: ['Sabbath Sermons', 'Evangelistic Messages', 'Bible Studies', 'Youth Messages', 'Family Life', 'Christian Living', 'Prophecy', 'Prayer and Spiritual Growth'],
  chorals: ['Church Choir', 'Youth Choir', 'Quartets', 'Solo Performances', 'Special Music', 'Worship Music', 'Guest Choirs', 'Instrumental Music', 'Twi Songs', 'Ghanaian Songs'],
  events: ['Worship', 'Evangelism', 'Youth', 'Music', 'Health', 'Community Outreach', 'Prayer', 'Special Programmes'],
  news: ['Latest News', 'Church Announcements', 'Ministry Updates', 'Special Programmes', 'Community Activities'],
  gallery: ['Worship Services', 'Church Programmes', 'Youth Activities', 'Choir and Music', 'Community Outreach', 'Evangelism', 'Special Events'],
}

export const musicLanguages = ['English', 'Twi', 'Fante', 'Ga', 'Ewe']

/** The world church's own websites. */
export const officialLinks = {
  adventist: 'https://www.adventist.org/',
  beliefs: 'https://www.adventist.org/beliefs/',
}
