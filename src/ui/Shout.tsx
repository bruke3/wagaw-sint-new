/** A comic burst. Hidden from screen readers, because the words beside it say the same thing. */
export function Shout({ children }: { children: string }) {
  return (
    <div className="shout" aria-hidden="true">
      <svg viewBox="0 0 132 92" preserveAspectRatio="none" className="absolute inset-0 -z-10 size-full">
        <path
          fill="#fffdf6"
          d="M66 0l11 15L97 4l2 17 24-4-9 17 18 9-16 10 12 17-22-1-1 19-20-9-12 17-13-15-18 13-4-18-25 5 9-18L0 50l17-9L5 23l23 1 1-18 20 10z"
        />
      </svg>
      {children}
    </div>
  )
}
