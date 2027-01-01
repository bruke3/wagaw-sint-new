import type { Look } from './Person'

/** Everyday clothes, and nothing that hints at ethnicity, region or religion. */
export const looks = {
  talker: { skin: '#9c5d38', shade: '#7d4526', blush: '#b5623f', hairColor: '#24140f', hair: 'short', top: '#1a5aa8', moustache: true, glasses: true, cap: '#34180e', tell: 'glasses' },
  proud: { skin: '#7b482c', shade: '#5f331d', blush: '#95502f', hairColor: '#1d0f12', hair: 'afro', top: '#d2231a', hoops: true, straightMouth: true, gaze: [0, 4], tell: 'earring' },
  sleepy: { skin: '#b57a50', shade: '#96603a', blush: '#c9835a', hairColor: '#d9d2c6', browColor: '#e9e3d8', hair: 'tufts', top: '#34180e', wrap: 'gabi', moustache: true, sleepy: true, straightMouth: true, tell: 'awake' },
  quick: { skin: '#8a5535', shade: '#6d4026', blush: '#a05f3c', hairColor: '#1d0f12', hair: 'braids', top: '#1a5aa8', hoops: true, tell: 'eyebrow' },
  newcomer: { skin: '#a8683f', shade: '#88502d', blush: '#bd7049', hairColor: '#1d0f12', hair: 'afro', top: '#fbc61a', tell: 'blush' },
  polite: { skin: '#7b482c', shade: '#5f331d', blush: '#95502f', hairColor: '#1d0f12', hair: 'bun', top: '#fbc61a', hoops: true, tell: 'smile' },
  mother: { skin: '#945b39', shade: '#764427', blush: '#b0643f', hairColor: '#24140f', hair: 'shuruba', top: '#0a7540', wrap: 'netela', hoops: true },
  friend: { skin: '#a8683f', shade: '#88502d', blush: '#bd7049', hairColor: '#1d0f12', hair: 'short', top: '#fbc61a' },
  weyala: { skin: '#8a5233', shade: '#6b3b21', blush: '#a45a38', hairColor: '#1d0f12', hair: 'short', top: '#d2231a', cap: '#fbc61a' },
} satisfies Record<string, Look>
