import { useState } from 'react'
import { mediaUrl } from '../lib/api'
import { useSiteSettings } from '../lib/siteSettings'

function initialsOf(member) {
  if (member?.initials) return member.initials
  const words = String(member?.name || '').trim().split(/\s+/).slice(0, 2)
  return words.map((word) => word.charAt(0).toUpperCase()).join('')
}

const alphaCache = new Map()

/**
 * Periksa apakah foto punya area transparan. Foto potret (PNG transparan)
 * ditampilkan utuh, sedangkan foto biasa (JPG/PNG latar penuh) memenuhi kartu.
 */
function hasTransparency(image) {
  try {
    const size = 32
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size

    const context = canvas.getContext('2d')
    if (!context) return false

    context.clearRect(0, 0, size, size)
    context.drawImage(image, 0, 0, size, size)

    const { data } = context.getImageData(0, 0, size, size)
    for (let index = 3; index < data.length; index += 4) {
      if (data[index] < 250) return true
    }
    return false
  } catch {
    return false
  }
}

function usePhotoState(photo) {
  const [state, setState] = useState(() => ({
    src: photo,
    alpha: photo ? (alphaCache.get(photo) ?? null) : null,
    failed: false,
    ready: !photo,
  }))

  const current =
    state.src === photo
      ? state
      : {
          src: photo,
          alpha: photo ? (alphaCache.get(photo) ?? null) : null,
          failed: false,
          ready: false,
        }

  const onLoad = (event) => {
    const cached = alphaCache.get(photo)
    const alpha = cached === undefined ? hasTransparency(event.currentTarget) : cached

    if (cached === undefined) alphaCache.set(photo, alpha)

    setState({ src: photo, alpha, failed: false, ready: true })
  }

  const onError = () => {
    setState({ src: photo, alpha: null, failed: true, ready: true })
  }

  return { ...current, onLoad, onError }
}

/**
 * Kartu potret dua lapis: latar (warna/garis) dan foto di depannya.
 */
export default function MemberPortrait({
  member,
  variant = 'light',
  ratio = 'aspect-[4/5]',
  className = '',
  initialsSize = 'text-[clamp(2.6rem,9vw,3.6rem)]',
}) {
  const { theme } = useSiteSettings()
  const photo = mediaUrl(member?.photo_path)
  const { alpha, failed, ready, onLoad, onError } = usePhotoState(photo)
  const isDark = variant === 'dark'
  const background = member?.photo_bg || (isDark ? theme.night : theme.paper)
  const line = isDark ? `${theme.paper}1f` : `${theme.ink}14`
  const accent = isDark ? theme.signal : theme.forest
  const showPhoto = Boolean(photo) && !failed
  const cutout = alpha === true

  return (
    <div
      className={`relative isolate overflow-hidden ${ratio} ${className}`}
      style={{ background }}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage: `linear-gradient(to right, ${line} 1px, transparent 1px)`,
          backgroundSize: '22px 22px',
        }}
      />

      {showPhoto ? (
        <img
          src={photo}
          alt={member?.name || ''}
          loading="lazy"
          onLoad={onLoad}
          onError={onError}
          className={`pointer-events-none absolute select-none transition duration-500 ease-out group-hover:scale-[1.02] ${
            ready ? 'opacity-100' : 'opacity-0'
          } ${
            cutout
              ? 'inset-x-0 bottom-0 mx-auto h-[94%] w-full object-contain object-bottom'
              : 'inset-0 h-full w-full object-cover object-center'
          }`}
        />
      ) : (
        <span
          aria-hidden="true"
          className={`absolute inset-0 grid place-items-center font-extrabold tracking-[-0.04em] leading-none ${initialsSize}`}
          style={{ color: isDark ? theme.paper : theme.forest }}
        >
          {initialsOf(member)}
        </span>
      )}

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px"
        style={{ background: accent, opacity: 0.55 }}
      />
    </div>
  )
}
