# Wagaw Sint New? (ዋጋው ስንት ነው?): Product Requirements Document

- **Version:** 0.2 (0.1 was approved on 2027-01-01. This one adds section 5.1 and the changes in decision 013)
- **Date:** 2027-01-01
- **Related:** [Decision log](decisions.md), [Paper test](../paper-test.html), [Rule simulation](../prototype/simulate.mjs)

## 1. Summary

Your mother sends you to Merkato with a shopping list and not quite enough money. Five sellers stand between you and going home. Each has a secret lowest price, a personality and a habit that gives away a bluff. Haggle well, then face the hardest judge of all: your mother asking, "ዋጋው ስንት ነው?"

**Goal of version 1:** prove that reading a seller is fun on a phone, and that people want another market day.

## 2. Audience

Ethiopian university students on Android phones, often with limited data, come first. Young workers, teenagers and the diaspora come second.

## 3. Free-only rule

Nothing in this project may require payment, a bank card or a trial to build, run or play.

| Need | Choice | Cost and limits |
|---|---|---|
| App | React, TypeScript, Vite, Tailwind | Free and open source |
| Offline play | vite-plugin-pwa | Free and open source |
| Tests and checks | Vitest, Playwright, Oxlint, Zod | Free and open source |
| Amharic font | Noto Sans Ethiopic | Free, open font licence |
| Code and automatic builds | GitHub, public project | Free for public projects |
| Hosting | GitHub Pages | Free for public projects, up to a 1 GB site and about 100 GB of traffic a month. It can't be used to run an online business |
| Computer sellers | Our own rules, running on the phone | Free. **No AI service**, because those charge per use |
| Database | None in version 1 | Nothing to pay for |

At 500 KB per first visit, 100 GB is roughly 200,000 new players a month. Free plans can change, so the game is plain files that can move to another host.

## 4. Game rules

All numbers are starting values from the simulation. They will be tuned with real players.

### 4.1 A market day

- A day has 5 items from 5 different sellers and lasts about 4 minutes.
- The list shows what the neighbor paid for each item. This is close to the fair price, but never exact.
- The mother gives 150% of the fair price of the whole list, which is less than the first prices together.
- Money left over goes home. Money spent early isn't there for the last seller.
- The day ends when every item is bought or lost.

### 4.2 The seller

| Hidden from the player | Visible to the player |
|---|---|
| Lowest price they will accept: 80% to 115% of fair | First price: 160% to 230% of fair |
| Which tactics work on them | Personality, shown by face and words |
| Whether "last price" is a bluff | Patience: 4 to 6 turns |

### 4.3 A turn

The player does one thing:

- **Make an offer.** Every further offer in a row works half as well. A very low offer costs extra patience.
- **Use a tactic,** once each per seller. Each seller has two that work well and two that annoy them.
- **Walk away.** If there is real room in the price, the seller calls you back with a better one. If not, the item is gone. In the first two turns, nobody believes you.
- **Accept the price.**

When patience runs out, the seller names a final price: take it or leave it.

### 4.4 Tactics

| Tactic | English |
|---|---|
| ይሄ ምንድን ነው? | What is this? (point out a defect) |
| እዚያ ማዶ ይረክሳል | It's cheaper over there |
| ጓደኛዬን ልጠይቅ | Let me ask my friend |
| ያለኝ ይሄ ብቻ ነው | This is all I have |
| ደንበኛ እኮ ነኝ! | I'm a regular! |
| ሲያምር! | How beautiful! (praise; not in the paper test) |

Cards that fall flat in the paper test are replaced.

### 4.5 Tells

- A tell is a small change in the seller's face **and** words, so it never depends on sight, color or sound alone.
- It appears in about 80% of bluffs and 15% of honest moments. It is a good clue, not a guarantee.
- Each personality has its own tell, which players learn across several days.

### 4.6 The seller's own moves

Sellers also use tactics from the paper test, such as "የመጨረሻ ዋጋ!" (last price) and "ሻይ ይምጣ!" (bring tea), which stops you walking away for one turn. Each seller uses at most one. These are **not simulated yet**.

### 4.7 Mother's verdict

At home, your mother judges each price and gives the day a funny title to keep and share. There are 8 titles, based on how well the bought items were haggled and on items missing. Even a perfect day gets a small complaint. The player also becomes an animal: a sheep (በግ, easy to fool) when cheated, a fox in between and a lion (አንበሳ) after a great day.

### 4.8 Balance targets

"Saved" means the share of the possible saving that a player won. Each row is 100,000 simulated purchases.

| Way of playing | Saved | Target |
|---|--:|---|
| Pays the first price | 0% | Lowest |
| Walks away at once | 20% | Under 40% |
| Numbers only | 34% | Under 40% |
| Splits the difference | 38% | Under 40% |
| Random tactics | 54% | 45% to 60% |
| Beginner who is right half the time | 68% | 60% to 75% |
| Reads the seller well | 83% | 75% to 90% |

The first version of the rules failed: numbers alone saved 78%, almost as much as reading the seller (87%). These simulated players are rough guesses. The targets are now automatic tests against the real sellers, and whole days are simulated with their budget.

## 5. Version 1 features

| ID | Feature | Done when |
|---|---|---|
| F1 | Market day | A player can go from the list to the verdict under section 4 |
| F2 | Offers | A price can be set with large buttons or a slider, by touch and keyboard |
| F3 | Tactics | Used tactics are clearly marked, and each gets a reaction from the seller |
| F4 | Tells | Every personality has a tell in face and words |
| F5 | Walking away | There is a short moment of suspense before the seller calls back or doesn't |
| F6 | After each deal | The seller's secret limit is revealed, so the player learns |
| F7 | Verdict and sharing | The title becomes an image to share or save |
| F8 | Collection | Found titles and known sellers stay visible |
| F9 | Resume | Closing the app and returning continues the same haggle |
| F10 | Language | Amharic and English can be switched at any time |
| F11 | Offline | After the first visit, the game works without a connection |

**Screens:** Home, List, Haggle, Verdict, Collection, Settings.

### 5.1 Built so far

| Done | Partly | Not yet |
|---|---|---|
| F1 to F11 | Content: all 6 sellers and 8 titles, but 10 of 20 items and one line per situation | The sellers' own moves (4.6) |

## 6. Content

- 6 seller personalities, 20 items and 8 titles.
- About 150 short seller lines, at most 80 characters each.
- The Amharic is written first, not translated, and avoids gendered "you" where possible.
- A native speaker reads every Amharic line before release.
- **Boundaries:** humor comes from personality, never from ethnicity, religion, region or accent. No real shops or people. No betting, cash prizes or paid chances.

## 7. Quality

| Area | Requirement |
|---|---|
| Data | First download at most 500 KB compressed, fonts included |
| Screens | Works from 320 px wide without sideways scrolling |
| Accessibility | Readable contrast, full keyboard play, screen reader labels, reduced motion respected |
| Privacy | No account, tracking or personal data |
| Reliability | Damaged saved data leads to a clean start, never a broken screen |

## 8. Later, not in version 1

1. **Two players on one phone,** with one of them as the seller. No server needed.
2. **Online duels.** These need a server, so we build them only if a free plan is enough when we get there.
3. Holiday markets, more sellers and other Ethiopian languages.

## 9. Measuring success

We watch 10 people play.

| Question | Target |
|---|---|
| Do they finish the first day? | 7 of 10 |
| Do they start a second without being asked? | 6 of 10 |
| Can they describe one seller's tell after three days? | 6 of 10 |
| Do they show someone their mother's verdict? | 4 of 10 |

## 10. Risks

| Risk | Response |
|---|---|
| Haggling is funny face to face but flat on a screen | The Telegram round in the paper test checks this before we code |
| It becomes arithmetic | The balance targets in 4.8 become automatic tests |
| Sellers repeat themselves | Several lines for every situation, and recent ones are avoided |
| Sellers feel like stereotypes | The boundaries in section 6, and a check by testers |
| Prices go out of date | Prices live in one file, and the rules use percentages |

## 11. Open questions

1. Is the shopper "I", as in Yilugnta? **Default:** yes.
2. Does the mother appear only at the end, or also call during the day? **Default:** only at the end.
