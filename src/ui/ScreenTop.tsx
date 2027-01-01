import type { Labels } from '../i18n/labels'

/** The tibeb, a way home and the title, for screens outside the market. */
export function ScreenTop({ t, title }: { t: Labels; title: string }) {
  return (
    <>
      <div className="tibeb" />
      <div className="flex items-center gap-1 px-2 py-1.5">
        <a href="#/home" aria-label={t.back} className="grid size-11 flex-none place-items-center">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="w-6" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 4l-8 8 8 8" />
          </svg>
        </a>
        <h1 data-focus tabIndex={-1} className="text-[24px] leading-tight">
          {title}
        </h1>
      </div>
    </>
  )
}
