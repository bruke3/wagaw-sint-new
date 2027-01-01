# Wagaw Sint New?: Design System

- **Version:** 0.2 (approved 2027-01-01)
- **Date:** 2027-01-01
- **See it:** [mockups.html](mockups.html), a throwaway prototype. None of its code goes into the game. The first design is kept in [mockups-v1.html](mockups-v1.html).

## 1. The idea: a loud, familiar Merkato where nobody wants to be the sheep

Everything on screen should make an Ethiopian think "I know this": the blue-and-white taxi, the weyala shouting "መርካቶ! መርካቶ!", the sheep on the roof, the tibeb border of a netela, the tea glass, the mother who is never impressed.

**The running joke is the በግ.** In Amharic, a sheep is someone who is easy to fool. A sheep stands at every stall and watches you haggle. Pay too much and it laughs, then you go home as the sheep. Haggle well and you are an አንበሳ (lion).

**The price is still alive.** It hangs on cardboard, and the seller crosses it out and rewrites it in marker.

## 2. Color

| Name | Value | Where Ethiopians know it from |
|---|---|---|
| Green | `#0a7540`, `#096a3a` | Painted corrugated iron walls |
| Yellow | `#fbc61a` | Yellow jerrycans, painted shop signs |
| Red | `#d2231a` | Tibeb, painted shop signs |
| Blue | `#1a5aa8` | The minibus taxi |
| White | `#fffdf6` | Netela and gabi |
| Coffee | `#34180e` | Coffee. All text |
| Cardboard | `#ddb07a` | Price tags and titles **only** |

Green, yellow and red appear together in patterns, but never as a flag, and no emblem is used. The game stays away from politics.

Measured text contrast (WCAG AA asks for 4.5): coffee on white 16.1, coffee on yellow 10.3, coffee on cardboard 8.2, white on blue 6.8, used tactic on yellow 6.4, white on green 5.8, white on red 5.3, old price on cardboard 5.4, red on white 5.2, yellow logo on green 3.6 (large text needs only 3).

## 3. Patterns

- **Tibeb:** a woven diamond border between the picture and the words, on every screen.
- **Mesob:** larger diamonds on the seller's counter.
- **Painted sign:** the logo is yellow with a red edge on a green wall, like a hand-painted shop.

Diamonds only. Crosses are avoided, because they carry religious meaning.

## 4. Type

- **Noto Sans Ethiopic,** weights 500 and 800. Free, open font licence.
- **Marker digits,** drawn by us, for every amount of money. Screen readers get the normal number.

| Use | Size |
|---|---:|
| Logo | 62 px |
| Current price | 46 px |
| Title | 30 px |
| Shout | 25 px |
| Seller's words | 17 px |
| Tactics | 15 px |
| Smallest text | 13 px |

Sizes shrink on short phones. Buttons stay at least 44 px high.

## 5. Characters

Big heads, big noses and very big moustaches, cut from flat shapes without outlines. **A mood takes over the whole face:**

| Mood | What happens | When |
|---|---|---|
| Shock | Eyes pop, cap flies up, hands on head: "እንዴ?!" | An offer, or a defect pointed out |
| Crying | Streams of tears, moustache droops: "ወይኔ!" | A tactic that works |
| Angry | Steam from the ears: "ኤጭ!" | A tactic that fails |
| Money eyes | "ብር" in both eyes, gold tooth shows | You paid too much |
| Bluffing | Different for each seller, see below | The tell |
| Calm | Smiling | The rest of the time |

A reaction lasts 1.7 seconds. Then the face settles, and only then does the tell show.

| Seller | Bluffing habit |
|---|---|
| The talker | Glasses slip and he sweats |
| The proud one | Touches her earring |
| The sleepy one | Suddenly wide awake |
| The one in a hurry | One eyebrow jumps above her head |
| The new one | Cheeks and ears turn red |
| The polite one | The smile freezes |

**Side characters:** the sheep reacts to everything. Your friend pops up and says something unhelpful or brilliant. The mother ululates, sighs or holds her head.

**Respect:** everyone is drawn in the same funny way, so the joke is the mood and never a group of people. Names describe personality only. Nothing hints at ethnicity, region or religion.

## 6. Endings

| Result | You are | Mother |
|---|---|---|
| Saved 75% or more of what was possible | የመርካቶ አንበሳ (The lion of Merkato) | "እልልልል!" |
| Saved 45% to 75% | ብልጥ ቀበሮ (A clever fox) | "እህህ..." |
| Saved less | ዛሬ በጉ እኔ ነኝ (Today, I'm the sheep) | "ወይኔ ልጄ!" |
| Saved less than 10% | የወርቅ በግ (The golden sheep) | "ወይኔ ብሬ!" |
| Bought nothing | ባዶ እጄን መጣሁ (Came home empty-handed) | "ዕቃውስ?" |

The lion, the fox and the sheep each have a second title for days with missing items: "a lion with a hole in the bag", "a fox who went halfway" and "a sheep with half a bag".

The animal wears the netela if you bought one. The shared picture (1080 by 1350) shows the same scene with the logo, the quote and the money that came home.

## 7. Components

| Component | Behavior |
|---|---|
| **Price tag** | Keeps the last two prices crossed out, writes the new one and swings |
| **Tea glass** | Shows patience, with a number beside it. Empty means last price |
| **Tactics** | Used ones are crossed out, like an old price |
| **Walk away** | The stall shrinks while you count three steps. Then you're called back with "ኧረ ይምጡ!", or you aren't |
| **Main button** | Red, and never shown while a choice is open, so no move looks like the right one |

## 8. Motion

Reactions are quick (under half a second) and answer something the player did. Only three small things move on their own: the weyala waving, the sheep chewing and the seller sweating. With reduced motion turned on, nothing moves.

## 9. Voice

Sellers are warm and dramatic, and never insult the player. They use polite Amharic (እርስዎ), which also avoids gendered "you". The player speaks as "I", so the sheep joke is always told about oneself.

## 10. Checked and not yet checked

**Checked:** every screen and ending in Amharic and English on 390, 360 and 320 px wide phones with no cut-off text, keyboard play, reduced motion and the real Amharic font, all in Edge.

**Not yet checked:**
- Real phones, Safari and screen readers.
- The Amharic, which needs a native reader. Especially "ኤጭ!", "እህህ..." and the በግ joke.
- Whether people notice the tell among all the jokes.
- Sound, which is not made.
- The share menu on a real phone.
