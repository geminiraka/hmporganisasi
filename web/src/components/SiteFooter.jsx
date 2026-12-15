import { ArrowUpRight, AtSign, Mail, MapPin, MessageSquare } from 'lucide-react'
import { Link } from 'react-router-dom'
import { interpolate, useSiteSettings } from '../lib/siteSettings'
import SiteLogo from './SiteLogo'

const explore = [
  { to: '/profil', label: 'Profil organisasi' },
  { to: '/pengurus', label: 'Kepengurusan' },
  { to: '/divisi', label: 'Seksi bidang' },
  { to: '/program', label: 'Program kerja' },
]

const services = [
  { to: '/agenda', label: 'Agenda kegiatan' },
  { to: '/kabar', label: 'Kabar sekolah' },
  { to: '/aspirasi', label: 'Kotak aspirasi' },
  { to: '/daftar', label: 'Pendaftaran anggota' },
  { to: '/masuk', label: 'Presensi pengurus' },
]

export default function SiteFooter() {
  const { identity, content } = useSiteSettings()

  return (
    <footer className="relative mt-10 overflow-hidden rounded-t-[2.5rem] bg-night text-paper">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_85%_0%,rgba(157,20,36,0.4),transparent_60%),radial-gradient(45%_60%_at_5%_100%,rgba(231,165,27,0.18),transparent_60%)]"
      />
      <div aria-hidden="true" className="grid-lines pointer-events-none absolute inset-0 opacity-30" />

      <div className="wrap relative py-14 md:py-20">
        <div className="grid gap-12 border-b border-white/10 pb-12 lg:grid-cols-[1.5fr_0.7fr_0.7fr_1fr] lg:gap-10">
          <div>
            <Link to="/" className="group flex items-center gap-3">
              <SiteLogo
                size="lg"
                single
                className="transition-transform duration-300 ease-out group-hover:scale-110"
              />
              <span>
                <span className="block text-[1.85rem] font-extrabold leading-none tracking-[-0.03em]">
                  {identity.short}
                </span>
                <span className="mt-1.5 block text-[8.5px] font-extrabold uppercase tracking-[0.24em] text-paper/45">
                  Kabinet OSIS · {identity.period}
                </span>
              </span>
            </Link>

            <p className="mt-6 max-w-[42ch] text-sm leading-relaxed text-paper/60">
              {interpolate(content.footer_note, identity)}
            </p>

            <div className="mt-7 flex flex-wrap gap-2 text-[11px]">
              <a
                href={`mailto:${identity.email}`}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-paper/75 transition-colors hover:border-white/35 hover:bg-white/10 hover:text-paper"
              >
                <Mail size={13} strokeWidth={1.8} />
                {identity.email}
              </a>
              <a
                href={`https://instagram.com/${identity.instagram.replace('@', '')}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-paper/75 transition-colors hover:border-white/35 hover:bg-white/10 hover:text-paper"
              >
                <AtSign size={13} strokeWidth={1.8} />
                {identity.instagram}
                <ArrowUpRight size={11} />
              </a>
            </div>
          </div>

          <nav aria-label="Jelajahi" className="text-sm">
            <p className="text-[9.5px] font-extrabold uppercase tracking-[0.22em] text-signal">Jelajahi</p>
            <ul className="mt-5 space-y-3">
              {explore.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-paper/60 transition-colors hover:text-paper"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Layanan" className="text-sm">
            <p className="text-[9.5px] font-extrabold uppercase tracking-[0.22em] text-signal">Layanan</p>
            <ul className="mt-5 space-y-3">
              {services.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-paper/60 transition-colors hover:text-paper"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="rounded-[1.5rem] border border-white/12 bg-white/[0.06] p-5 backdrop-blur-sm">
            <p className="flex items-center gap-2 text-[9.5px] font-extrabold uppercase tracking-[0.2em] text-signal">
              <MapPin size={13} strokeWidth={1.9} />
              Sekretariat
            </p>
            <p className="mt-3 text-sm leading-relaxed text-paper/70">{identity.address}</p>
            <p className="mt-2 text-[11px] leading-relaxed text-paper/40">
              Buka setiap jam istirahat pertama di ruang OSIS.
            </p>
            <Link
              to="/aspirasi"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-signal px-4 py-2 text-[11px] font-extrabold text-white shadow-[0_12px_28px_-14px_rgba(255,122,0,0.8)] transition-transform hover:-translate-y-0.5"
            >
              <MessageSquare size={13} strokeWidth={2.2} />
              Sampaikan aspirasi
            </Link>
          </div>
        </div>

        <p
          aria-hidden="true"
          data-parallax="0.6"
          className="display parallax-layer mt-10 select-none bg-gradient-to-b from-paper/15 to-transparent bg-clip-text text-[clamp(4rem,17vw,13rem)] leading-[0.78] text-transparent"
        >
          {identity.short}
        </p>

        <div className="mt-8 flex flex-col gap-4 border-t border-white/10 pt-6 text-[9.5px] uppercase tracking-[0.12em] text-paper/45 md:flex-row md:items-center md:justify-between">
          <p className="flex items-start gap-2 normal-case tracking-normal">
            <MapPin size={13} strokeWidth={1.8} className="mt-0.5 shrink-0 text-signal" />
            {identity.address}
          </p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>{identity.short} {identity.period}</span>
            <span className="hidden h-3 w-px bg-paper/25 md:block" />
            <span>Dibangun untuk bekerja, bukan sekadar dipajang.</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
