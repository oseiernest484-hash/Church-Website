import { categories, musicLanguages, photos } from '../../data'
import type { CollectionName } from '../../types'

export interface AdminField {
  name: string
  label: string
  type: 'text' | 'textarea' | 'lines' | 'date' | 'time' | 'select' | 'photo' | 'media' | 'checkbox'
  required?: boolean
  options?: string[]
  help?: string
}
export interface AdminCollection {
  name: CollectionName
  title: string
  singular: string
  /** The field shown as the record's name in the table. */
  titleField: string
  categoryField?: string
  path?: string
  file: string
  fields: AdminField[]
}

const photo: AdminField = { name: 'photo', label: 'Photograph', type: 'photo', required: true, options: Object.keys(photos) }
const media: AdminField = { name: 'media', label: 'Recording', type: 'media', help: 'Use only recordings the church has permission to publish.' }

export const collections: Record<CollectionName, AdminCollection> = {
  ministries: {
    name: 'ministries', title: 'Ministries', singular: 'ministry', titleField: 'name', path: '/ministries', file: 'ministries.json',
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'summary', label: 'Short introduction', type: 'text', required: true },
      { name: 'purpose', label: 'Purpose', type: 'textarea', required: true },
      { name: 'activities', label: 'Activities', type: 'lines', help: 'One activity on each line.' },
      { name: 'leader', label: 'Leader', type: 'text', help: 'Leave empty until confirmed.' },
      { name: 'contact', label: 'Contact', type: 'text', help: 'Leave empty until confirmed.' },
      { name: 'meets', label: 'Meeting time', type: 'text' },
      { name: 'announcementTitle', label: 'Announcement heading', type: 'text' }, { name: 'announcement', label: 'Announcement', type: 'textarea' }, { name: 'announcementBy', label: 'Announcement signed by', type: 'text' }, { name: 'announcementRole', label: 'Their role', type: 'text' }, photo,
    ],
  },
  sermons: {
    name: 'sermons', title: 'Sermons', singular: 'sermon', titleField: 'title', categoryField: 'category', path: '/sermons', file: 'sermons.json',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'speaker', label: 'Speaker', type: 'text', help: 'Leave empty until confirmed.' },
      { name: 'speakerRole', label: 'Designation or ministry of the speaker', type: 'text' },
      { name: 'date', label: 'Date', type: 'date', required: true },
      { name: 'bibleText', label: 'Bible text', type: 'text', help: 'For example, John 3:16.' },
      { name: 'category', label: 'Category', type: 'select', options: categories.sermons, required: true },
      { name: 'playlist', label: 'Playlist', type: 'text', help: 'For example, Sabbath Worship. A new name starts a new playlist.' },
      { name: 'duration', label: 'Length', type: 'text', help: 'For example, 1:04:18.' },
      { name: 'description', label: 'Description', type: 'textarea', required: true }, media, photo,
      { name: 'featured', label: 'Feature this sermon', type: 'checkbox' },
    ],
  },
  chorals: {
    name: 'chorals', title: 'Chorals', singular: 'recording', titleField: 'title', categoryField: 'category', path: '/chorals', file: 'chorals.json',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'performer', label: 'Performed by', type: 'text', required: true },
      { name: 'composer', label: 'Composer', type: 'text', help: 'Leave empty until verified.' },
      { name: 'arranger', label: 'Arranger', type: 'text' },
      { name: 'author', label: 'Author of the words', type: 'text' },
      { name: 'language', label: 'Language', type: 'select', options: musicLanguages },
      { name: 'sheetMusic', label: 'Sheet music file', type: 'text', help: 'For example, sheet-music/my-song.pdf. Only music that the church may share.' },
      { name: 'download', label: 'Audio file to download', type: 'text', help: 'For example, media/my-song.mp3.' },
      { name: 'category', label: 'Category', type: 'select', options: categories.chorals, required: true },
      { name: 'date', label: 'Date recorded', type: 'date', required: true },
      { name: 'duration', label: 'Duration', type: 'text', help: 'For example, 4:12.' },
      { name: 'description', label: 'Description', type: 'textarea', required: true }, media, photo,
      { name: 'featured', label: 'Feature this recording', type: 'checkbox' },
    ],
  },
  events: {
    name: 'events', title: 'Events', singular: 'event', titleField: 'title', categoryField: 'category', path: '/events', file: 'events.json',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'date', label: 'Date', type: 'date', required: true },
      { name: 'startTime', label: 'Starts', type: 'time' },
      { name: 'endTime', label: 'Ends', type: 'time' },
      { name: 'venue', label: 'Venue', type: 'text' },
      { name: 'category', label: 'Category', type: 'select', options: categories.events, required: true },
      { name: 'description', label: 'Short description', type: 'text', required: true },
      { name: 'details', label: 'Details', type: 'textarea' }, photo,
    ],
  },
  news: {
    name: 'news', title: 'News and Announcements', singular: 'article', titleField: 'headline', categoryField: 'category', path: '/news', file: 'news.json',
    fields: [
      { name: 'headline', label: 'Headline', type: 'text', required: true },
      { name: 'date', label: 'Publication date', type: 'date', required: true },
      { name: 'author', label: 'Author or ministry', type: 'text', required: true },
      { name: 'category', label: 'Category', type: 'select', options: categories.news, required: true },
      { name: 'excerpt', label: 'Summary', type: 'text', required: true },
      { name: 'body', label: 'Article', type: 'lines', required: true, help: 'Start a new line for each paragraph.' }, photo,
    ],
  },
  gallery: {
    name: 'gallery', title: 'Gallery', singular: 'photograph', titleField: 'caption', categoryField: 'category', path: '/gallery', file: 'gallery.json',
    fields: [
      { name: 'caption', label: 'Caption', type: 'text', required: true },
      { name: 'category', label: 'Category', type: 'select', options: categories.gallery, required: true },
      { name: 'album', label: 'Album', type: 'text', help: 'A new name starts a new album.' },
      { name: 'videoId', label: 'YouTube video ID', type: 'text', help: 'Only for videos. It is the part after v= in the address.' }, photo,
    ],
  },
}

export const sections = [
  { id: '', label: 'Dashboard Overview' }, { id: 'church-information', label: 'Church Information' }, { id: 'ministries', label: 'Ministries' },
  { id: 'sermons', label: 'Sermons' }, { id: 'bible-resources', label: 'Bible Resources' }, { id: 'hymns', label: 'SDA Hymns' },
  { id: 'chorals', label: 'Chorals' }, { id: 'events', label: 'Events' }, { id: 'news', label: 'News and Announcements' }, { id: 'gallery', label: 'Gallery' },
  { id: 'prayer-requests', label: 'Prayer Requests' }, { id: 'visitor-information', label: 'Visitor Information' },
  { id: 'contact-information', label: 'Contact Information' }, { id: 'settings', label: 'Website Settings' },
]

/** Proposed access for each role. This only changes the demonstration menu. It protects nothing. */
export const roles: Record<string, string[] | 'all'> = {
  'Super Administrator': 'all',
  Pastor: ['', 'church-information', 'ministries', 'sermons', 'bible-resources', 'events', 'news', 'prayer-requests', 'visitor-information'],
  'Church Administrator': ['', 'church-information', 'ministries', 'events', 'news', 'visitor-information', 'contact-information', 'settings'],
  'Communications Officer': ['', 'sermons', 'events', 'news', 'gallery', 'contact-information'],
  'Ministry Leader': ['', 'ministries', 'events', 'news', 'gallery'],
  'Music and Choir Administrator': ['', 'hymns', 'chorals', 'events', 'gallery'],
}
