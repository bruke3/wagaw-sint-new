const routes = ['home', 'market', 'sellers', 'settings'] as const

export type Route = (typeof routes)[number]

/** Reads a URL hash such as "#/market". Anything unknown shows the home screen. */
export function parseRoute(hash: string): Route {
  const name = hash.replace(/^#\//, '')
  return routes.find((route) => route === name) ?? 'home'
}
