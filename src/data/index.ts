import siteJson from './site.json'
import photosJson from './photos.json'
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
  pastor: { name: Nullable; message: Nullable }
  contact: Record<
    'address' | 'digitalAddress' | 'phone' | 'whatsapp' | 'email' | 'prayerEmail' | 'officeHours' | 'mapUrl',
    Nullable
  >
  social: Record<string, Nullable>
  services: { name: string; day: Nullable; time: Nullable; description: string }[]
  leadership: { role: string; name: Nullable }[]
  history: Nullable
  mission: Nullable
  vision: Nullable
  choir: { name: Nullable; rehearsalDay: Nullable; rehearsalTime: Nullable; director: Nullable }
}

export const site = siteJson as Site
export const photos = photosJson as Record<string, Photo>
export const dailyVerses = versesJson
export const beliefs = beliefsJson

export const navigation = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/ministries', label: 'Ministries' },
  { to: '/sermons', label: 'Sermons' },
  { to: '/online-bible', label: 'Online Bible' },
  { to: '/hymns', label: 'SDA Hymns' },
  { to: '/chorals', label: 'Chorals' },
  { to: '/events', label: 'Events' },
  { to: '/news', label: 'News' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/prayer-requests', label: 'Prayer Requests' },
  { to: '/contact', label: 'Contact Us' },
]

export const categories = {
  sermons: ['Sabbath Sermons', 'Evangelistic Messages', 'Bible Studies', 'Youth Messages', 'Family Life', 'Christian Living', 'Prophecy', 'Prayer and Spiritual Growth'],
  chorals: ['Church Choir', 'Youth Choir', 'Quartets', 'Solo Performances', 'Special Music', 'Worship Music', 'Guest Choirs', 'Instrumental Music'],
  events: ['Worship', 'Evangelism', 'Youth', 'Music', 'Health', 'Community Outreach', 'Prayer', 'Special Programmes'],
  news: ['Latest News', 'Church Announcements', 'Ministry Updates', 'Special Programmes', 'Community Activities'],
  gallery: ['Worship Services', 'Church Programmes', 'Youth Activities', 'Choir and Music', 'Community Outreach', 'Evangelism', 'Special Events'],
}

/** The world church's own websites. */
export const officialLinks = {
  adventist: 'https://www.adventist.org/',
  beliefs: 'https://www.adventist.org/beliefs/',
}
