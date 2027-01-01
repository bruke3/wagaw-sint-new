// Design experiment, not game code. Run with: node prototype/simulate.mjs
// Question: does reading the seller beat just trading numbers?

const DAYS = 20000;
const ITEMS_PER_DAY = 5;

// Same seed, same results, so a change in the numbers comes from a change in the rules.
function makeRandom(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const RULES = {
  floor: [0.8, 1.15], // secret limit, compared with the fair price
  opening: [1.6, 2.3], // first price, compared with the fair price
  patience: [4, 6],
  insultBelow: 0.6, // an offer under this share of the limit costs extra patience
  concession: 0.16, // how much of the remaining room a first offer removes
  offerFatigue: 0.5, // every further offer in a row works this much as well as the one before
  greed: 0.5, // the seller accepts only offers this far above the limit, as a share of the room
  tacticHit: 0.5, // room removed by a tactic this seller is weak to
  tacticNeutral: 0.15,
  tacticMissPatience: 2,
  walkNeedsRoom: 0.2, // the seller calls you back only if the room is at least this share of the limit
  walkDrop: 0.55,
  walkDropTooEarly: 0.2, // on the first two turns the seller doesn't believe you
  tellWhenBluffing: 0.8,
  tellWhenHonest: 0.15
};

// Each seller has two weak tactics and two that annoy them.
const TACTICS = ["defect", "otherShop", "friend", "broke", "regular", "praise"];
const SELLERS = [
  { name: "talker", weak: ["friend", "regular"], hates: ["broke", "otherShop"] },
  { name: "proud", weak: ["praise", "regular"], hates: ["defect", "otherShop"] },
  { name: "tired", weak: ["broke", "defect"], hates: ["friend", "praise"] },
  { name: "sharp", weak: ["otherShop", "defect"], hates: ["regular", "broke"] }
];

function startHaggle(random, rules) {
  const between = ([a, b]) => a + random() * (b - a);
  const fair = 100;
  const floor = fair * between(rules.floor);
  const opening = fair * between(rules.opening);
  return {
    fair, floor, opening, ask: opening,
    patience: Math.round(between(rules.patience)),
    seller: SELLERS[Math.floor(random() * SELLERS.length)],
    used: new Set(), lastOffer: 0, offersInRow: 0, price: null, over: false, turns: 0
  };
}

const room = (h) => h.ask - h.floor;

function act(h, move, random, rules) {
  h.turns++;
  h.offersInRow = move.type === "offer" ? h.offersInRow + 1 : 0;
  if (move.type === "accept") { h.price = h.ask; h.over = true; return; }
  if (move.type === "walk") {
    if (!h.used.has("walk") && room(h) / h.floor >= rules.walkNeedsRoom) {
      h.used.add("walk");
      h.ask -= room(h) * (h.turns <= 2 ? rules.walkDropTooEarly : rules.walkDrop);
      h.patience -= 1;
    } else { h.over = true; return; }
  }
  if (move.type === "tactic") {
    h.used.add(move.tactic);
    if (h.seller.weak.includes(move.tactic)) { h.ask -= room(h) * rules.tacticHit; h.patience -= 1; }
    else if (h.seller.hates.includes(move.tactic)) h.patience -= rules.tacticMissPatience;
    else { h.ask -= room(h) * rules.tacticNeutral; h.patience -= 1; }
  }
  if (move.type === "offer") {
    const raised = move.price > h.lastOffer;
    h.lastOffer = move.price;
    if (move.price >= h.floor + room(h) * rules.greed) { h.price = move.price; h.over = true; return; }
    if (raised) h.ask -= (h.ask - Math.max(move.price, h.floor)) * rules.concession * rules.offerFatigue ** (h.offersInRow - 1);
    h.patience -= move.price < h.floor * rules.insultBelow ? 2 : 1;
  }
  // At the end of their patience the seller makes one final "take it or leave it".
  if (h.patience <= 0) { h.final = true; }
  h.tell = random() < (room(h) / h.floor >= rules.walkNeedsRoom ? rules.tellWhenBluffing : rules.tellWhenHonest);
}

// What a player can see: prices, patience, the seller's type and the tell. Never the limit.
const offer = (price) => ({ type: "offer", price });
const PLAYERS = {
  "Pays the first price": () => ({ type: "accept" }),
  "Splits the difference": (h) => h.turns >= 3 ? { type: "accept" } : offer((h.ask + (h.lastOffer || h.opening * 0.4)) / 2),
  "Numbers only, creeps up": (h) => offer(h.lastOffer ? h.lastOffer * 1.12 : h.opening * 0.4),
  "Walks away at once": (h) => h.used.has("walk") ? { type: "accept" } : { type: "walk" },
  "Random tactics": (h, random) => {
    const left = TACTICS.filter((t) => !h.used.has(t));
    return h.turns >= 3 || !left.length ? { type: "accept" } : { type: "tactic", tactic: left[Math.floor(random() * left.length)] };
  },
  "Beginner, half right": (h, random) => {
    const left = TACTICS.filter((t) => !h.used.has(t));
    const weak = left.filter((t) => h.seller.weak.includes(t));
    const pool = weak.length && random() < 0.5 ? weak : left;
    if (h.patience > 2) return { type: "tactic", tactic: pool[Math.floor(random() * pool.length)] };
    if (h.tell && !h.used.has("walk") && random() < 0.5) return { type: "walk" };
    return { type: "accept" };
  },
  "Reads the seller": (h) => {
    const tactic = h.seller.weak.find((t) => !h.used.has(t));
    if (tactic && h.patience > 1) return { type: "tactic", tactic };
    if (h.tell && !h.used.has("walk") && h.patience > 1) return { type: "walk" };
    if (h.patience > 1) return offer(Math.max(h.lastOffer * 1.05, h.ask * 0.9));
    return { type: "accept" };
  }
};

export function simulate(rules = RULES) {
  const rows = {};
  for (const [name, choose] of Object.entries(PLAYERS)) {
    const random = makeRandom(7);
    let saved = 0, missed = 0, paid = 0, deals = 0, turns = 0;
    const total = DAYS * ITEMS_PER_DAY;
    for (let i = 0; i < total; i++) {
      const h = startHaggle(random, rules);
      while (!h.over) {
        if (h.final) { h.price = h.ask; h.over = true; break; }
        act(h, choose(h, random), random, rules);
      }
      turns += h.turns;
      if (h.price === null) missed++;
      else { deals++; paid += h.price; saved += (h.opening - h.price) / (h.opening - h.floor); }
    }
    rows[name] = {
      "Saved, of what was possible": Math.round((100 * saved) / total) + "%",
      "Average price (fair = 100)": Math.round(paid / deals),
      "Left without the item": Math.round((100 * missed) / total) + "%",
      "Turns": (turns / total).toFixed(1)
    };
  }
  return rows;
}

console.table(simulate());
