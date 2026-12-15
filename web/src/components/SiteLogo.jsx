import { useState } from 'react'
import { BookOpen, Compass, Crown, Flame, Leaf, Sparkles, Star } from 'lucide-react'
import { mediaUrl } from '../lib/api'
import { useSiteSettings } from '../lib/siteSettings'

const ICONS = {
  sparkles: Sparkles,
  compass: Compass,
  star: Star,
  leaf: Leaf,
  crown: Crown,
  book: BookOpen,
  flame: Flame,
}

const sizes = {
  sm: { box: 'h-9 w-9', letter: 'text-[1.45rem]', icon: 17 },
  md: { box: 'h-10 w-10', letter: 'text-[1.7rem]', icon: 19 },
  lg: { box: 'h-12 w-12', letter: 'text-[2rem]', icon: 22 },
  xl: { box: 'h-16 w-16', letter: 'text-[2.7rem]', icon: 28 },
}

export default function SiteLogo({ theme, size = 'md', className = '' }) {
  const context = useSiteSettings()
  const active = theme || context.theme
  const config = sizes[size] || sizes.md
  const Icon = ICONS[active.logo_icon]
  const primary = mediaUrl(active.logo_image)
  const secondary = mediaUrl(active.logo_image_2)
  const [failedImage, setFailedImage] = useState(null)
  const dual = Boolean(active.logo_dual && secondary)

  const tile = (image, key) => {
    const imageFailed = Boolean(image) && failedImage === image

    return (
      <span
        key={key}
        aria-hidden="true"
        className={`grid shrink-0 place-items-center overflow-hidden rounded-2xl border border-line-strong bg-paper-2 text-forest shadow-sm ${config.box}`}
      >
        {image && !imageFailed ? (
          <img
            src={image}
            alt=""
            className="h-full w-full object-contain p-1"
            onError={() => setFailedImage(image)}
          />
        ) : Icon ? (
          <Icon size={config.icon} strokeWidth={1.8} />
        ) : (
          <span className={`font-serif font-extrabold leading-none ${config.letter}`}>
            {(active.logo_letter || 'A').slice(0, 2)}
          </span>
        )}
      </span>
    )
  }

  return (
    <span className={`inline-flex shrink-0 items-center gap-2 ${className}`}>
      {tile(primary, 'primary')}
      {dual ? tile(secondary, 'secondary') : null}
    </span>
  )
}
