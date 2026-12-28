import Webamp from 'webamp'
function notify(event: string) {
  if (parent !== window) parent.postMessage({ player: event }, location.origin)
}
const amp = new Webamp({
  initialTracks: [],
  enableHotkeys: true,
  handleAddUrlEvent: () => null,
  windowLayout: {
    main: { position: { top: 0, left: 0 } },
    equalizer: { position: { top: 116, left: 0 } },
    playlist: { position: { top: 232, left: 0 } },
  },
})
amp.onClose(() => notify('close'))
amp.onMinimize(() => notify('minimize'))
window.addEventListener('pointerdown', () => notify('focus'))
window.addEventListener('message', (e) => {
  if (
    e.origin !== location.origin ||
    e.source !== parent ||
    !Array.isArray(e.data?.files)
  )
    return
  const files: File[] = e.data.files.filter(
    (file: unknown) => file instanceof File,
  )
  if (!files.length) return
  const tracks = files.map((file) => ({ blob: file, defaultName: file.name }))
  if (amp.getPlaylistTracks().length) amp.appendTracks(tracks)
  else amp.setTracksToPlay(tracks)
})
amp
  .renderWhenReady(document.getElementById('player')!)
  .then(() => notify('ready'))
  .catch(() => notify('error'))
