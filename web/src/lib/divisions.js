import {
  BookOpen,
  FlaskConical,
  HeartHandshake,
  Leaf,
  Megaphone,
  Palette,
  Sparkles,
  Store,
  Trophy,
} from 'lucide-react'

export const divisionIcons = {
  keagamaan: BookOpen,
  'sosial-kemanusiaan': HeartHandshake,
  'olahraga-kesehatan': Trophy,
  'seni-budaya': Palette,
  'pendidikan-iptek': FlaskConical,
  'lingkungan-hidup': Leaf,
  kewirausahaan: Store,
  'humas-media': Megaphone,
}

export function divisionIcon(slug) {
  return divisionIcons[slug] || Sparkles
}
