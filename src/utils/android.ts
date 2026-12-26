/**
 * The Android app shows this website in a WebView, which has no share sheet,
 * clipboard permission or downloads. MainActivity.java provides them as
 * `SantasiApp`. Here they are connected to the standard browser functions, so
 * the rest of the code does not need to know where it is running.
 */
interface AndroidBridge {
  share(title: string, text: string): void
  copy(text: string): void
  saveFile(name: string, mimeType: string, text: string): void
  /** Copies a file that is part of the app to a place the person chooses. */
  saveAsset?(path: string, name: string, mimeType: string): void
}
declare global {
  interface Window {
    SantasiApp?: AndroidBridge
  }
}

export function connectAndroid() {
  const app = window.SantasiApp
  if (!app) return
  const share = async (d?: ShareData) => app.share(d?.title ?? '', [d?.text, d?.url].filter(Boolean).join('\n'))
  Object.defineProperty(navigator, 'share', { value: share, configurable: true })
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t: string) => app.copy(t) }, configurable: true })
}

export function saveTextFile(name: string, mimeType: string, text: string) {
  if (window.SantasiApp) return window.SantasiApp.saveFile(name, mimeType, text)
  const url = URL.createObjectURL(new Blob([text], { type: mimeType }))
  Object.assign(document.createElement('a'), { href: url, download: name }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
