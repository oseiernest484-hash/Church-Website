import { site } from '../data'

/** Ghana keeps Greenwich time all year, so UTC hours are church hours. */
export function liveNow(now = new Date()) {
  const { day, from, to } = site.live
  return now.getUTCDay() === day && now.getUTCHours() >= from && now.getUTCHours() < to
}

export function nextLive(now = new Date()) {
  const { day, from } = site.live
  const ahead = (day - now.getUTCDay() + 7) % 7
  const at = (n: number) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + n, from))
  return at(ahead) > now ? at(ahead) : at(ahead + 7)
}

export const youtube = {
  channel: site.social.YouTube ?? '',
  /** Opens the stream when there is one, and the channel when there is not. */
  live: `${site.social.YouTube}/live`,
  subscribe: `${site.social.YouTube}?sub_confirmation=1`,
  liveEmbed: `https://www.youtube-nocookie.com/embed/live_stream?channel=${site.youtubeChannelId}`,
  /** Every channel has a list of its uploads, newest first. Its address is the channel's with UU in place of UC. */
  newestEmbed: `https://www.youtube-nocookie.com/embed/videoseries?list=UU${site.youtubeChannelId.slice(2)}`,
}
