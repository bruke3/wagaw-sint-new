const base =
  'flex items-center justify-center rounded-[14px] px-4 py-2 text-center leading-tight transition-transform active:translate-y-[3px]'

/** Red is for the one way forward. While a choice is open, no button may be red. */
export const buttonStyle = {
  main: `${base} min-h-[54px] w-full bg-red text-[19px] font-extrabold text-white`,
  plain: `${base} min-h-12 bg-netela text-coffee`,
  move: `${base} min-h-12 bg-blue font-extrabold text-white`,
}
