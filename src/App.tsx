import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Loading } from './components/ui'
import SiteLayout from './layouts/SiteLayout'
import Home from './pages/Home'

const About = lazy(() => import('./pages/About'))
const Leaders = lazy(() => import('./pages/Leaders'))
const SabbathSchool = lazy(() => import('./pages/SabbathSchool'))
const Beliefs = lazy(() => import('./pages/Beliefs'))
const Ministries = lazy(() => import('./pages/Ministries'))
const MinistryDetail = lazy(() => import('./pages/MinistryDetail'))
const Sermons = lazy(() => import('./pages/Sermons'))
const SermonDetail = lazy(() => import('./pages/SermonDetail'))
const Live = lazy(() => import('./pages/Live'))
const Bible = lazy(() => import('./pages/bible/Bible'))
const BibleReader = lazy(() => import('./pages/bible/BibleReader'))
const BibleSearch = lazy(() => import('./pages/bible/BibleSearch'))
const ReadingPlans = lazy(() => import('./pages/bible/ReadingPlans'))
const MyBible = lazy(() => import('./pages/bible/MyBible'))
const Hymns = lazy(() => import('./pages/Hymns'))
const HymnDetail = lazy(() => import('./pages/HymnDetail'))
const Chorals = lazy(() => import('./pages/Chorals'))
const ChoralDetail = lazy(() => import('./pages/ChoralDetail'))
const Events = lazy(() => import('./pages/Events'))
const EventDetail = lazy(() => import('./pages/EventDetail'))
const News = lazy(() => import('./pages/News'))
const NewsDetail = lazy(() => import('./pages/NewsDetail'))
const Gallery = lazy(() => import('./pages/Gallery'))
const PrayerRequests = lazy(() => import('./pages/PrayerRequests'))
const Visit = lazy(() => import('./pages/Visit'))
const Contact = lazy(() => import('./pages/Contact'))
const Giving = lazy(() => import('./pages/Giving'))
const SiteSearch = lazy(() => import('./pages/SiteSearch'))
const Privacy = lazy(() => import('./pages/Privacy'))
const NotFound = lazy(() => import('./pages/NotFound'))
const Admin = lazy(() => import('./pages/admin/Admin'))

export default function App() {
  return (
    <Routes>
      <Route path="admin/*" element={<Suspense fallback={<Loading />}><Admin /></Suspense>} />
      <Route element={<SiteLayout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="about/leaders" element={<Leaders />} />
        <Route path="sabbath-school" element={<SabbathSchool />} />
        <Route path="about/beliefs" element={<Beliefs />} />
        <Route path="ministries" element={<Ministries />} />
        <Route path="ministries/:slug" element={<MinistryDetail />} />
        <Route path="sermons" element={<Sermons />} />
        <Route path="sermons/:slug" element={<SermonDetail />} />
        <Route path="live" element={<Live />} />
        <Route path="online-bible" element={<Bible />} />
        <Route path="online-bible/search" element={<BibleSearch />} />
        <Route path="online-bible/plans" element={<ReadingPlans />} />
        <Route path="online-bible/my-bible" element={<MyBible />} />
        <Route path="online-bible/:book" element={<BibleReader />} />
        <Route path="online-bible/:book/:chapter" element={<BibleReader />} />
        <Route path="hymns" element={<Hymns />} />
        <Route path="hymns/:number" element={<HymnDetail />} />
        <Route path="chorals" element={<Chorals />} />
        <Route path="chorals/:slug" element={<ChoralDetail />} />
        <Route path="events" element={<Events />} />
        <Route path="events/:slug" element={<EventDetail />} />
        <Route path="news" element={<News />} />
        <Route path="news/:slug" element={<NewsDetail />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="prayer-requests" element={<PrayerRequests />} />
        <Route path="visit" element={<Visit />} />
        <Route path="contact" element={<Contact />} />
        <Route path="giving" element={<Giving />} />
        <Route path="search" element={<SiteSearch />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
