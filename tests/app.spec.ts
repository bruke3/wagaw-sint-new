import { expect, test, type Page } from '@playwright/test'
import { verdicts } from '../src/content/lines'
import { formatBirr } from '../src/content/money'
import { act, currentStop, judge, replay, startDay, titles, type Action, type Day, type Title } from '../src/engine/day'
import { tactics } from '../src/engine/haggle'

const progressKey = 'wagaw.progress.v1'
const settingsKey = 'wagaw.settings.v1'

// Any error on the page, including a blocked resource, fails the test.
let problems: string[] = []
test.beforeEach(({ page }) => {
  problems = []
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text())
  })
})
test.afterEach(() => expect(problems).toEqual([]))

type Saved = { day: { seed: number; actions: Action[] } | null; titles: string[]; met: string[] }

const heading = (page: Page, name: string | RegExp) => page.getByRole('heading', { name, exact: true })
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: true })
const readProgress = (page: Page): Promise<Saved> => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? 'null'), progressKey)

/** Longer than doubleTapTime in App.tsx, because a person needs a moment to see a new screen. */
const look = (page: Page) => page.waitForTimeout(400)

/** Puts saved data in place before the game starts, but not again after a reload. */
async function prepare(page: Page, { language = 'en', ...progress }: Partial<Saved> & { language?: string } = {}) {
  await page.addInitScript(
    ([settings, saved, data]) => {
      if (sessionStorage.getItem('prepared')) return
      sessionStorage.setItem('prepared', 'yes')
      localStorage.setItem(settings, JSON.stringify(data.settings))
      localStorage.setItem(saved, JSON.stringify(data.progress))
    },
    [settingsKey, progressKey, { settings: { language }, progress: { day: null, titles: [], met: [], ...progress } }] as const,
  )
}

/** The first day for which the actions are allowed and lead to the wanted moment. */
function findDay(actions: Action[], wanted: (day: Day) => boolean = () => true) {
  for (let seed = 1; seed < 5000; seed++) {
    const day = replay({ seed, actions })
    if (day && wanted(day)) return { seed, actions }
  }
  throw new Error('No such day')
}

const first = (day: Day) => {
  const [stop] = day.stops
  if (!stop) throw new Error('A day without stops')
  return stop
}

test('a whole day from the taxi to the verdict', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await prepare(page)
  // The same day every time, and a clock that can skip the pauses.
  await page.addInitScript(() => {
    crypto.getRandomValues = (array) => {
      if (array instanceof Uint32Array) array.fill(7)
      return array
    }
  })
  await page.clock.install()
  const skip = (time: number) => page.clock.runFor(time)
  await page.goto('/')
  await button(page, "Taxi! I'm getting in!").click()
  await expect(heading(page, 'Things to buy. No being a sheep!')).toBeFocused()

  for (let stop = 1; stop <= 5; stop++) {
    await skip(400)
    await button(page, /^Next: /).click()
    await expect(heading(page, new RegExp(`, ${stop} of 5$`))).toBeFocused()
    await skip(400)
    await button(page, 'How beautiful!').click()
    await expect(button(page, 'How beautiful!')).toBeDisabled()
    const buy = button(page, /^Buy for /)
    if (await buy.isVisible()) await buy.click()
    else await button(page, 'Walk away').click()
    await skip(1700)
    // A bluffing seller calls back once, so a player without enough money must leave twice.
    const done = page.getByText('Seller’s secret limit')
    await expect(done.or(page.getByText('Let’s talk!'))).toBeVisible()
    if (!(await done.isVisible())) {
      await button(page, 'Walk away').click()
      await skip(1700)
    }
    await expect(done).toBeVisible()
    await skip(400)
    await button(page, stop === 5 ? 'Home to Mom' : 'Continue').click()
  }

  const saved = await readProgress(page)
  const day = saved.day && replay(saved.day)
  if (!day) throw new Error('The day was not saved')
  const { title } = judge(day)
  await expect(heading(page, verdicts[title].name.en)).toBeFocused()
  expect(saved.titles).toEqual([title])
  expect(saved.met).toHaveLength(5)

  await page.reload()
  await expect(heading(page, verdicts[title].name.en)).toBeVisible()
  await button(page, 'Another day at the market').click()
  await expect(heading(page, 'Things to buy. No being a sheep!')).toBeVisible()
  expect((await readProgress(page)).titles).toEqual([title])
})

test('the taxi drives off before the market opens', async ({ page }) => {
  await prepare(page)
  await page.goto('/')
  await button(page, "Taxi! I'm getting in!").click()
  await expect(page.locator('.taxi.leaving')).toBeVisible()
  await expect(page).toHaveURL(/#\/market$/)
  await page.goBack()
  await expect(button(page, 'Continue')).toBeVisible()
})

test('an offer uses the chosen price, and the seller answers it', async ({ page }) => {
  const record = findDay([{ type: 'next' }], (day) => first(day).haggle.opening > 2000)
  await prepare(page, { day: record })
  await page.goto('/#/market')
  const { opening } = first(startDay(record.seed)).haggle
  const start = Math.round((opening * 0.45) / 50) * 50
  await button(page, '50 less').click()
  await button(page, '50 more').click()
  await button(page, '50 more').click()
  await expect(page.getByLabel(`My offer ${formatBirr(start + 50)}`)).toBeVisible()
  await button(page, 'Offer this').click()
  await expect(page.getByText(`${formatBirr(start + 50)}?! What will my children eat?`)).toBeVisible()
  expect((await readProgress(page)).day?.actions.at(-1)).toEqual({ type: 'offer', price: start + 50 })
})

test('the bluffing habit shows only after the reaction', async ({ page }) => {
  const actions: Action[] = [{ type: 'next' }]
  const tactic: Action = { type: 'tactic', tactic: 'defect' }
  const day = findDay([...actions, tactic], (d) => first(d).seller.id === 'talker' && first(d).haggle.tell)
  await prepare(page, { day: { seed: day.seed, actions } })
  await page.goto('/#/market')
  await button(page, 'What is this?').click()
  await expect(page.locator('.seller.mood-shock')).toBeVisible()
  await expect(page.getByText('I’m telling the truth')).toBeVisible()
  await expect(page.locator('.seller.mood-tell .slipped')).toBeVisible()
})

test('walking away has suspense, and the seller calls back', async ({ page }) => {
  await prepare(page, { day: findDay([{ type: 'next' }]) })
  await page.goto('/#/market')
  await button(page, 'Walk away').click()
  await expect(page.getByText('One... two... three steps...')).toBeVisible()
  await expect(button(page, 'Walk away')).toBeHidden()
  expect((await readProgress(page)).day?.actions).toHaveLength(1)
  await expect(page.getByText('Where are you going? Let’s talk!')).toBeVisible()
  await button(page, 'Walk away').click()
  await expect(heading(page, /^Nobody called me back/)).toBeFocused()
})

/** Opens the verdict of a day on which every first price was paid. */
async function openVerdict(page: Page) {
  const actions: Action[] = []
  let day = startDay(3)
  while (day.phase !== 'home') {
    const wishes: Action[] = [{ type: 'next' }, { type: 'accept' }, { type: 'walk' }]
    const action = wishes.find((wish) => act(day, wish))
    const after = action && act(day, action)
    if (!after) throw new Error('Stuck')
    actions.push(action)
    day = after
  }
  await prepare(page, { day: { seed: 3, actions } })
  await page.goto('/#/market')
  await expect(heading(page, verdicts[judge(day).title].name.en)).toBeVisible()
}

test('shares the verdict as a picture, and closing the menu saves nothing', async ({ page }) => {
  await page.addInitScript(() => {
    const shared: File[] = []
    Object.assign(window, { shared })
    navigator.canShare = () => true
    navigator.share = async (data) => {
      shared.push(...(data?.files ?? []))
      if (shared.length > 1) throw new DOMException('Closed', 'AbortError')
    }
  })
  let downloads = 0
  page.on('download', () => downloads++)
  await openVerdict(page)
  await button(page, 'Send to a friend').click()
  const sharedCount = () => page.evaluate(() => (window as unknown as { shared: File[] }).shared.length)
  await expect.poll(sharedCount).toBe(1)
  const picture = await page.evaluate(async () => {
    const [file] = (window as unknown as { shared: File[] }).shared
    if (!file) return null
    const { width, height } = await createImageBitmap(file)
    return { name: file.name, type: file.type, width, height, small: file.size < 500_000 }
  })
  expect(picture).toEqual({ name: 'wagaw-sint-new.png', type: 'image/png', width: 1080, height: 1350, small: true })

  await button(page, 'Send to a friend').click()
  await expect.poll(sharedCount).toBe(2)
  await page.waitForTimeout(300) // Long enough for a wrong download to start.
  expect(downloads).toBe(0)
  await expect(button(page, 'Send to a friend')).toBeVisible()
})

test('saves the picture where sharing is not supported', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.canShare = () => false
  })
  await openVerdict(page)
  const download = page.waitForEvent('download')
  await button(page, 'Send to a friend').click()
  expect((await download).suggestedFilename()).toBe('wagaw-sint-new.png')
  await expect(button(page, 'Picture saved')).toBeVisible()
})

test('says so when the picture cannot be made, and can try again', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.canShare = () => false
    const toBlob = HTMLCanvasElement.prototype.toBlob
    let tries = 0
    HTMLCanvasElement.prototype.toBlob = function (callback, ...rest) {
      if (++tries <= 2) callback(null)
      else toBlob.call(this, callback, ...rest)
    }
  })
  await openVerdict(page)
  await page.waitForTimeout(500) // The picture drawn in advance fails first.
  await button(page, 'Send to a friend').click()
  await button(page, 'That did not work. Try again.').click()
  await expect(button(page, 'Picture saved')).toBeVisible()
})

test('a double tap on "Next" does not also buy', async ({ page }) => {
  await prepare(page, { day: findDay([]) })
  await page.goto('/#/market')
  const box = await button(page, /^Next: /).boundingBox()
  if (!box) throw new Error('The button is not visible')
  await page.mouse.dblclick(box.x + box.width * 0.7, box.y + box.height / 2)
  await expect(heading(page, /, 1 of 5$/)).toBeVisible()
  expect((await readProgress(page)).day?.actions).toEqual([{ type: 'next' }])
})

test('the same haggle continues after a reload and in the other language', async ({ page }) => {
  await prepare(page, { day: findDay([{ type: 'next' }, { type: 'tactic', tactic: 'friend' }], (day) => !first(day).haggle.result) })
  await page.goto('/#/settings')
  const before = await readProgress(page)
  await button(page, 'አማርኛ').click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'am')
  await page.reload()
  await page.getByRole('link', { name: 'ወደ ኋላ' }).click()
  await look(page)
  await button(page, 'ልቀጥል').click()
  await expect(button(page, 'ጓደኛዬን ልጠይቅ')).toBeDisabled()
  expect(await readProgress(page)).toEqual(before)
})

test('can be played with the keyboard alone', async ({ page }) => {
  await prepare(page, { day: findDay([]) })
  await page.goto('/#/market')
  await page.keyboard.press('Tab')
  await expect(button(page, /^Next: /)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(heading(page, /, 1 of 5$/)).toBeFocused()
  await look(page)
  await page.keyboard.press('Tab')
  await expect(button(page, 'What is this?')).toBeFocused()
  await page.keyboard.press('Space')
  await expect(button(page, 'What is this?')).toBeDisabled()
  expect((await readProgress(page)).day?.actions).toHaveLength(2)
})

test('the collection hides sellers that are not met yet', async ({ page }) => {
  await prepare(page, { met: ['talker'], titles: ['fox'] })
  await page.goto('/')
  await page.getByRole('link', { name: 'Sellers I know' }).click()
  await expect(heading(page, 'Sellers I know')).toBeFocused()
  await expect(heading(page, 'The talker')).toBeVisible()
  await expect(heading(page, 'Not met yet')).toHaveCount(5)
  await expect(heading(page, 'Titles 1/8')).toBeVisible()
  await page.goBack()
  await expect(button(page, "Taxi! I'm getting in!")).toBeVisible()
})

test('deleting everything needs a second step', async ({ page }) => {
  await prepare(page, { titles: ['fox'] })
  await page.goto('/#/settings')
  await button(page, 'Delete everything').click()
  await button(page, 'Cancel').click()
  expect((await readProgress(page)).titles).toEqual(['fox'])
  await button(page, 'Delete everything').click()
  await button(page, 'Yes, delete').click()
  await expect(heading(page, 'ቅንብር')).toBeVisible()
  expect(await page.evaluate(() => localStorage.length)).toBe(0)
})

test('starts cleanly when everything saved is damaged', async ({ page }) => {
  await page.addInitScript(
    (keys) => keys.forEach((key) => localStorage.setItem(key, '{broken')),
    [progressKey, settingsKey],
  )
  await page.goto('/#/market')
  await expect(button(page, 'ታክሲ! ልግባ!')).toBeVisible()
})

test('works when the browser blocks saving', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get: () => { throw new DOMException('Blocked', 'SecurityError') } })
  })
  await page.goto('/')
  await button(page, 'ታክሲ! ልግባ!').click()
  await expect(button(page, /^አሁን /)).toBeVisible()
})

test('nothing moves when the player asked for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await prepare(page, { day: findDay([{ type: 'next' }]) })
  for (const screen of ['home', 'market']) {
    await page.goto(`/#/${screen}`)
    if (screen === 'market') await button(page, 'What is this?').click()
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  }
})

test('loads the Amharic font', async ({ page }) => {
  await page.goto('/')
  const weights = await page.evaluate(async () => {
    await document.fonts.ready
    return [...document.fonts].filter((font) => font.status === 'loaded').map((font) => font.weight)
  })
  expect(weights).toEqual(expect.arrayContaining(['500', '800']))
})

test('can be played without a connection after the first visit', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await context.setOffline(true)
  await page.reload()
  await button(page, 'ታክሲ! ልግባ!').click()
  await expect(heading(page, 'የሚገዙ ዕቃዎች። በግ መሆን የለም!')).toBeVisible()
  await look(page)
  await button(page, /^አሁን /).click()
  await look(page)
  await button(page, 'ሲያምር!').click()
  await expect(button(page, 'ሲያምር!')).toBeDisabled()
})

/** Plays at random in several styles until every title has been earned once. */
function dayForEachTitle() {
  const found = new Map<Title, { seed: number; actions: Action[] }>()
  for (let seed = 1; found.size < titles.length && seed < 5000; seed++) {
    const actions: Action[] = []
    let day = startDay(seed)
    while (day.phase !== 'home') {
      const { haggle, seller } = currentStop(day)
      const weak = seller.weak.find((tactic) => !haggle.used.includes(tactic))
      const unused = tactics.find((tactic, index) => !haggle.used.includes(tactic) && index >= seed % 6)
      const styles: Action[] = [
        { type: 'accept' },
        { type: 'walk' },
        weak && haggle.patience > 1 ? { type: 'tactic', tactic: weak } : haggle.tell && !haggle.walked ? { type: 'walk' } : { type: 'accept' },
        unused && haggle.turns < 1 ? { type: 'tactic', tactic: unused } : { type: 'accept' },
        unused && haggle.turns < 3 && haggle.patience > 0 ? { type: 'tactic', tactic: unused } : { type: 'accept' },
      ]
      let action: Action = day.phase === 'list' || haggle.result ? { type: 'next' } : (styles[seed % styles.length] ?? { type: 'walk' })
      let after = act(day, action)
      if (!after) {
        action = { type: 'walk' }
        after = act(day, action)
      }
      if (!after) throw new Error('Stuck')
      actions.push(action)
      day = after
    }
    const { title } = judge(day)
    if (!found.has(title)) found.set(title, { seed, actions })
  }
  return found
}

const sizes = [
  { width: 360, height: 640 },
  { width: 320, height: 568 },
]
for (const size of sizes) {
  for (const language of ['am', 'en']) {
    test(`every kind of screen fits ${size.width} by ${size.height} (${language})`, async ({ page }) => {
      test.setTimeout(60_000)
      await page.setViewportSize(size)
      await page.emulateMedia({ reducedMotion: 'reduce' }) // A swinging price tag cannot be measured.
      await page.goto('/')
      const tactic = (name: (typeof tactics)[number]): Action => ({ type: 'tactic', tactic: name })
      const days = dayForEachTitle()
      expect([...days.keys()].sort()).toEqual([...titles].sort())
      const states = [
        { name: 'home', screen: 'home', day: null },
        { name: 'settings', screen: 'settings', day: null },
        { name: 'list', screen: 'market', day: findDay([]) },
        ...tactics.map((name) => ({ name, screen: 'market', day: findDay([{ type: 'next' }, tactic(name)], (d) => first(d).haggle.tell) })),
        { name: 'final', screen: 'market', day: findDay([{ type: 'next' }, tactic('defect'), tactic('praise'), tactic('friend'), tactic('broke')], (d) => first(d).haggle.patience === 0) },
        { name: 'left', screen: 'market', day: findDay([{ type: 'next' }, { type: 'walk' }, { type: 'walk' }]) },
        { name: 'bought', screen: 'market', day: findDay([{ type: 'next' }, { type: 'accept' }]) },
        ...[...days].map(([name, day]) => ({ name, screen: 'market', day })),
      ]
      const wrong: string[] = []
      for (const { name, screen, day } of states) {
        await page.evaluate(
          ([settings, progress, data]) => {
            localStorage.setItem(settings, JSON.stringify({ language: data.language }))
            localStorage.setItem(progress, JSON.stringify({ day: data.day, titles: [], met: [] }))
            history.replaceState(null, '', `#/${data.screen}`)
          },
          [settingsKey, progressKey, { language, day, screen }] as const,
        )
        await page.reload()
        await page.locator('h1').waitFor()
        const size = await page.evaluate(async () => {
          await document.fonts.ready
          const { scrollHeight, scrollWidth, clientHeight, clientWidth } = document.documentElement
          const cut = [...document.querySelectorAll('button, a, h1, h2, output, .cardboard')].filter((box) => box.scrollWidth > box.clientWidth + 1)
          const low = [...document.querySelectorAll('button, a')].filter((box) => box.getBoundingClientRect().height < 43.5)
          const box = (selector: string) => document.querySelector(selector)?.getBoundingClientRect()
          const [price, patience] = [box('.price .cardboard'), box('.tea span')]
          const hidden = price && patience && price.bottom > patience.top + 1 && price.left < patience.right && price.right > patience.left
          return { down: scrollHeight - clientHeight, side: scrollWidth - clientWidth, cut: cut.map((b) => b.textContent), low: low.length, hidden: Boolean(hidden) }
        })
        if (size.down > 0 || size.side > 0 || size.cut.length > 0 || size.low > 0 || size.hidden) wrong.push(`${name}: ${JSON.stringify(size)}`)
      }
      expect(wrong).toEqual([])
    })
  }
}
