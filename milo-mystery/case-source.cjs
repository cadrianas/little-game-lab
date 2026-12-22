'use strict';
// Hand-written gardens and stories. build-cases.cjs adds the paw prints and the
// animals' notes, then writes cases.js.
//
// areas: one letter per square.  map: . grass  B bench  F flowers  S stump
// (animals can stand there)  T tree  W pond  C flowerpots (solid)  X the scene.
// rounds: how long the chain of deductions may be.  direct: how many notes may
// simply name an area or the thing the animal was on.  extra: how many animals
// may add a second note.
module.exports = [
  {
    id: 'moonflowers', title: 'Who dug up the moonflowers?', scene: 'hole', sceneName: 'the hole',
    cast: ['pip', 'bramble', 'clover', 'biscuit'], culprit: 'biscuit',
    names: {A: 'Rose walk', B: 'Orchard', C: 'Veg patch', D: 'Lawn'},
    intro: 'There is a hole in the flowerbed, and the moonflowers are lying beside it with their roots in the air. Four animals were in the garden last night.',
    ending: 'Biscuit buried eleven acorns in September and has been looking for the twelfth hole ever since. The moonflowers went back in before breakfast. Biscuit held the watering can.',
    areas: ['AAABB', 'AAABB', 'CCDBB', 'CCDDD', 'CCDDD'],
    map: ['.B.T.', '..F.S', 'T.X..', '.....', 'B.WF.'],
    paws: 1, rounds: [2, 3], direct: 2, extra: 0
  },
  {
    id: 'tart', title: 'The blackberry tart', scene: 'plate', sceneName: 'the empty plate',
    cast: ['bramble', 'puddle', 'clover', 'moss'], culprit: 'bramble',
    names: {A: 'Herb bed', B: 'Orchard', C: 'Lawn', D: 'Pond bank'},
    intro: 'A whole tart was cooling on the garden wall. Now there is a plate, some crumbs, and one very purple paw print that Milo has already licked.',
    ending: 'Bramble thought the tart had been left out for a birthday. It had not, and it was nobody’s birthday. There is a new one in the oven, and Bramble picked the berries.',
    areas: ['AABBB', 'AABBB', 'AACCB', 'DDCCC', 'DDDCC'],
    map: ['T.B..', '..F..', '.S.X.', 'F..T.', '..B.W'],
    paws: 1, rounds: [3, 4], direct: 1, extra: 0
  },
  {
    id: 'lantern', title: 'The lantern that went out', scene: 'lantern', sceneName: 'the lantern',
    cast: ['olive', 'pip', 'juniper', 'puddle', 'biscuit'], culprit: 'olive',
    names: {A: 'Rose walk', B: 'Orchard', C: 'Fern corner', D: 'Pond bank', E: 'Meadow'},
    intro: 'The big lantern burns all night, every night. At half past ten somebody blew it out, and three moths lodged a complaint.',
    ending: 'Olive wanted to see the comet, which only comes round every seventy-one years. Everyone else is a little cross about missing it. Olive drew them a picture.',
    areas: ['AAABBB', 'AAABBB', 'CCAABB', 'CCDDEE', 'CCDDEE', 'CCDDEE'],
    map: ['.F..T.', '..S..B', 'T..X..', '..WW.F', 'B.W..S', '....T.'],
    paws: 2, rounds: [3, 5], direct: 2, extra: 1
  },
  {
    id: 'teacups', title: 'The very clean teacups', scene: 'teacup', sceneName: 'the tea table',
    cast: ['puddle', 'soot', 'barley', 'clover', 'moss'], culprit: 'puddle',
    names: {A: 'Fern corner', B: 'Orchard', C: 'Lawn', D: 'Pond bank', E: 'Woodpile'},
    intro: 'Nine teacups were left out after the party, all of them sticky. This morning they were spotless, and stacked in order of size.',
    ending: 'Puddle cannot sleep when there is washing-up. The handle on the blue cup came off, and Puddle was hoping nobody would count.',
    areas: ['AABBBB', 'AABBBB', 'AACCBB', 'DDCCEE', 'DDCCEE', 'DDDEEE'],
    map: ['..T..B', 'F..S..', '.B....', 'W.X.T.', 'W...F.', '..S..T'],
    paws: 2, rounds: [4, 5], direct: 2, extra: 1
  },
  {
    id: 'scarf', title: 'The borrowed scarf', scene: 'peg', sceneName: 'the washing line',
    cast: ['pip', 'juniper', 'soot', 'bramble', 'olive'], culprit: 'pip',
    names: {A: 'Rose walk', B: 'Orchard', C: 'Lawn', D: 'Meadow', E: 'Pond bank'},
    intro: 'The red wool scarf went out on the washing line on Monday. On Tuesday there were two pegs and a loose thread.',
    ending: 'The thread led to a gap under the shed, and seven mice no bigger than thimbles. Pip offered to give the scarf back in the spring. It has been written down as a loan.',
    areas: ['AAAABB', 'AAAABB', 'CCCDBB', 'CCCDDD', 'EEEDDD', 'EEEEDD'],
    map: ['.T...S', 'B..F..', '..X.T.', 'F.S..B', '.T.W..', '..B.WF'],
    paws: 2, rounds: [4, 6], direct: 2, extra: 1
  },
  {
    id: 'seeds', title: 'The muddled seed packets', scene: 'seeds', sceneName: 'the seed box',
    cast: ['clover', 'pip', 'barley', 'moss', 'juniper', 'biscuit'], culprit: 'clover',
    names: {A: 'Rose walk', B: 'Orchard', C: 'Lawn', D: 'Herb bed', E: 'Meadow', F: 'Pond bank'},
    intro: 'The seed box was in alphabetical order. Now the beetroot is next to the sweet peas, and the carrots are in with the marigolds.',
    ending: 'Clover sorted them by colour. It took four hours and it does look better. The labels say what is what, so the box is staying as it is.',
    areas: ['AAABBB', 'AACBBB', 'DACCCB', 'DDCEEE', 'DDFFEE', 'DFFFEE'],
    map: ['.F.T..', 'B.....', '..S.X.', 'T..F.B', '..W..S', '.F.B.T'],
    paws: 2, rounds: [4, 6], direct: 2, extra: 2
  },
  {
    id: 'song', title: 'The song at midnight', scene: 'note', sceneName: 'the bandstand',
    cast: ['moss', 'olive', 'soot', 'puddle', 'bramble', 'clover'], culprit: 'moss',
    names: {A: 'Fern corner', B: 'Orchard', C: 'Rose walk', D: 'Pond bank', E: 'Lawn', F: 'Meadow'},
    intro: 'At midnight someone climbed onto the bandstand and sang all nine verses. The windows were open. Several of the verses were about flies.',
    ending: 'Moss has been practising for the spring concert and thought midnight was the polite time to do it. Rehearsals are now at four o’clock, with biscuits. Biscuit has asked for that to be reworded.',
    areas: ['AABBBC', 'AABBCC', 'AADDCC', 'EEDDCC', 'EEDFFF', 'EEEFFF'],
    map: ['.T.B..', '..F..S', 'S..W..', '.BX..T', 'F.T.F.', '...B..'],
    paws: 2, rounds: [4, 6], direct: 2, extra: 2
  },
  {
    id: 'spoons', title: 'Seven silver spoons', scene: 'spoon', sceneName: 'the picnic rug',
    cast: ['juniper', 'biscuit', 'olive', 'barley', 'pip', 'soot'], culprit: 'juniper',
    names: {A: 'Rose walk', B: 'Orchard', C: 'Fern corner', D: 'Pond bank', E: 'Lawn', F: 'Herb bed'},
    intro: 'There were seven spoons on the picnic rug and now there are none. When the wind gets up, something in the trees goes ting.',
    ending: 'Juniper had tied them to a branch with green string. It is the best wind chime anyone has heard, so the picnic things now include seven wooden spoons.',
    areas: ['AAAABB', 'CCAABB', 'CCDDBB', 'CCDDEE', 'CFFDEE', 'FFFEEE'],
    map: ['..B.T.', 'F..S..', '..T...', '.W.X.B', 'B.F..S', '..S.F.'],
    paws: 2, rounds: [5, 7], direct: 1, extra: 2
  },
  {
    id: 'honey', title: 'The empty honey jar', scene: 'honey', sceneName: 'the honey jar',
    cast: ['barley', 'bramble', 'moss', 'olive', 'clover', 'puddle', 'biscuit'], culprit: 'barley',
    names: {A: 'Rose walk', B: 'Orchard', C: 'Lawn', D: 'Beehives', E: 'Pond bank', F: 'Meadow', G: 'Woodpile'},
    intro: 'The honey was for the whole winter. The jar is empty, the lid is on straight, and somebody has washed the spoon.',
    ending: 'Barley had been up three nights making cough syrup for Olive, who was too embarrassed to ask. The bees heard about it and sent round another jar.',
    areas: ['AAABBBB', 'AAABBBB', 'ACCCBDD', 'CCCCDDD', 'EECFFDD', 'EEEFFGG', 'EEFFGGG'],
    map: ['.F.T..B', 'B...S..', '..T..F.', '.S.X..T', 'W..B...', 'W.F..S.', '..S..T.'],
    paws: 3, rounds: [5, 7], direct: 2, extra: 3
  },
  {
    id: 'parcel', title: 'The parcel on the step', scene: 'gift', sceneName: 'the parcel',
    cast: ['soot', 'juniper', 'pip', 'barley', 'olive', 'moss', 'bramble'], culprit: 'soot',
    names: {A: 'Fern corner', B: 'Rose walk', C: 'Orchard', D: 'Lawn', E: 'Meadow', F: 'Pond bank', G: 'Woodpile'},
    intro: 'Nothing is missing today. Something is extra. There is a parcel on the garden step, tied with blue ribbon, and the label says MILO.',
    ending: 'It was a new ball. Soot says it was only lying around, and that the ribbon was only lying around too. Soot stayed to watch Milo chase it until it got dark.',
    areas: ['AABBBCC', 'AABBBCC', 'AADBBCC', 'DDDDECC', 'FFDEEEG', 'FFFEEGG', 'FFFEGGG'],
    map: ['.T..F.B', 'S..B...', '..F..T.', '...S.F.', 'B.W.X..', '..WT..S', 'F..B..T'],
    paws: 3, rounds: [6, 9], direct: 1, extra: 3
  }
];
