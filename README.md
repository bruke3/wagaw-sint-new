# ዋጋው ስንት ነው? (Wagaw Sint New?)

A comedy game about haggling in Merkato. Your mother sends you shopping with a list and not quite enough money. Five sellers stand between you and going home. Learn how each one bluffs, or come home as the sheep.

In Amharic, a sheep (በግ) is someone who is easy to fool, and a lion (አንበሳ) is admired.

| Home | The list | A seller bluffing |
|---|---|---|
| ![The home screen with a minibus taxi and a sheep on its roof](docs/screenshots/home.png) | ![The mother looking over her shopping list](docs/screenshots/list.png) | ![A seller whose glasses slip while he bluffs](docs/screenshots/bluff.png) |

| A friend "helping" | A good deal | Mother's verdict |
|---|---|---|
| ![A friend appears beside the seller and says something](docs/screenshots/friend.png) | ![The seller cries and the secret limit is shown](docs/screenshots/deal.png) | ![The mother celebrates beside a lion](docs/screenshots/verdict.png) |

The verdict can be sent to friends as a picture:

<img src="docs/screenshots/shared-picture.png" alt="The picture a player shares, with the mother, a sheep and a funny title" width="320">

**Status:** playable. A whole market day works from the taxi to the verdict, in Amharic and English, also without a connection. Still to do:

- A native reader has not checked the Amharic yet.
- The prices are estimates, not checked Merkato prices.
- It has not been tested on real phones, in Safari or with a screen reader. Sharing especially needs a real phone.
- Planned for version 1 but not built: sellers' own tricks, 10 more items and more lines for each seller.

## How to play

- **Look at the list first.** It shows what the neighbor paid, which is close to a fair price.
- **Use tactics,** such as "It's cheaper over there". Each one delights some sellers and annoys others.
- **Watch the face and the words.** Every seller has a habit that gives away a bluff. It is a good clue, not a guarantee.
- **Walk away when they bluff,** and they call you back with a better price. If they were honest, the item is gone.
- **Keep an eye on the tea.** When the glass is empty, the price is final.

## Run it

You need Node.js 22.12 or newer. Everything used here is free and open source.

```powershell
npm install
npm run dev
```

Open the address it prints, normally `http://localhost:5173`.

If PowerShell says running scripts is disabled, use `npm.cmd` instead of `npm`.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the game and updates it as you edit |
| `npm run test` | Runs the fast tests, including thousands of simulated haggles |
| `npm run test:browser` | Builds the game and plays it in Microsoft Edge |
| `npm run lint` | Looks for common mistakes |
| `npm run build` | Checks types and creates the final files in `dist/` |
| `npm run check` | Runs everything above except `dev`. Use it before a commit. |

## Where things are

| Folder | Contents |
|---|---|
| `src/engine` | The rules of a haggle and a day, with no screen code |
| `src/content` | Sellers, items and everything they say, in Amharic and English |
| `src/art` | Every drawing, made in code |
| `src/features` | One folder per part of the game |
| `src/app` | Starts the game and chooses the screen |
| `src/ui` | Small pieces shared between screens |
| `src/i18n` | Button and label text in both languages |
| `src/storage` | What is saved on the device |
| `tests` | Browser tests |
| `docs` | Requirements, design and decisions |

To change a price, edit `src/content/items.ts`. To change what a seller says, edit `src/content/sellers.ts` or `src/content/lines.ts`.

## Technical choices

- **React, TypeScript, Vite and Tailwind.** No server, account or tracking. The first visit downloads about 280 KB, fonts included.
- **The sellers are plain rules, not an AI service.** They work offline and cost nothing to run.
- **Randomness can be repeated.** A day is saved as one starting number and the player's moves. Replaying them gives the same day, so a damaged or edited save is easy to detect.
- **The fun is tested.** Simulated players check that reading a seller beats trading numbers, and that all 8 endings can be earned.

## How I used Claude Code to design this project

I built this game with [Claude Code](https://claude.com/claude-code), Anthropic's coding assistant. I made the decisions, and it did the writing, drawing and coding.

1. **Choosing the idea.** I asked for project ideas that need only free tools, and picked this one. Claude Code looked for similar games and found none set in Ethiopia.
2. **Paper test.** Before any game code, Claude Code made printable haggling cards. I ran the test, and it passed.
3. **Planning the rules.** Claude Code wrote the requirements and simulated thousands of haggles. In the first version, trading numbers worked almost as well as reading the seller, so the rules were changed. I approved the plan.
4. **Design.** I thought the first design was not bad, but I asked for a funnier one with things and colors Ethiopians recognize. That led to the taxi, the tibeb, the angry mother and the sheep. I approved the second version.
5. **Building.** Claude Code wrote the game, drew the art in code and wrote the first draft of the Amharic.
6. **Testing and fixing.** Claude Code tested the rules and played the game in a real browser. It found two endings that could never be earned, and a speech bubble that covered the seller's eyes, where the clue is. Both are fixed.
7. **Sharing.** I asked for the mother's verdict to be shareable, so the game now turns it into a picture.

## Documents

- [Product requirements](docs/prd.md)
- [Design system](docs/design/design-system.md)
- [Decision log](docs/decisions.md)
- [Paper test](paper-test.html)

## Credits

Noto Sans Ethiopic is licensed under the SIL Open Font License 1.1.
