import { publicUrl } from '../assets/publicUrl'

export function LoadingScreen() {
  return (
    <div className="loading-screen" role="status" aria-live="polite">
      <span className="loading-label">Loading</span>
      <div className="loading-message" aria-hidden="true">
        <span className="loading-spin loading-spin--portrait">
          <img src={publicUrl('loading/portrait.webp')} alt="" />
        </span>
        <span className="loading-spin loading-spin--text">
          <img src={publicUrl('loading/take-your-time.webp')} alt="" />
        </span>
      </div>
    </div>
  )
}
