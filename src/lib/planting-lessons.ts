// Planting Lessons dataset adapted from Potting Bench — Tricky Plants (https://potting-bench.vercel.app/)
// Includes all six interactive step-by-step lessons with materials, hotspots, and botanical tips.

export type LessonLevel = 'Beginner' | 'Intermediate';

export type LessonId =
  | 'tomatoes'
  | 'strawberries'
  | 'avocado'
  | 'orchids'
  | 'succulents'
  | 'lavender'
  | 'peppers'
  | 'basil'
  | 'carrots'
  | 'seed_starting'
  | 'propagating'
  | 'grafting';

export type HotspotTone = 'good' | 'warn' | 'neutral';

export interface LessonHotspot {
  label: string;
  tone: HotspotTone;
  detail?: string;
}

export interface LessonStep {
  id: string;
  title: string;
  short: string;
  detail: string;
  seconds: number;
  tricky?: boolean;
  hotspots: LessonHotspot[];
}

export interface LessonTip {
  type: 'why' | 'mistake' | 'tip';
  title: string;
  text: string;
}

export interface LessonMaterial {
  id: string;
  name: string;
  note?: string;
}

export interface PlantingLesson {
  id: LessonId;
  title: string;
  plant: string;
  level: LessonLevel;
  summary: string;
  tricky: string;
  duration: string;
  totalSeconds: number;
  accentHex: string;
  tintBg: string;
  steps: LessonStep[];
  tips: LessonTip[];
  materials: LessonMaterial[];
}

function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

const RAW_LESSONS: Omit<PlantingLesson, 'duration' | 'totalSeconds'>[] = [
  {
    id: 'tomatoes',
    title: 'Planting Tomatoes',
    plant: 'Tomato',
    level: 'Beginner',
    summary:
      'Tomatoes are one of the few plants you should bury deep. Pot on a leggy seedling so the buried stem turns into extra roots.',
    tricky: 'Bury the stem right up to the leaves — deeper than it grew.',
    accentHex: '#C2412D',
    tintBg: '#FBF1EE',
    steps: [
      {
        id: 'choose-pot',
        title: 'Choose the next pot',
        short: 'Pot on into a 15–20 cm pot with a drainage hole. Tomatoes hate wet feet.',
        detail:
          'Go up one size at a time: a small seedling sulks in a big pot of wet soil. This is a stepping stone — it moves to its final 30 cm+ pot once roots fill this one. Whatever you use, water must be able to escape.',
        seconds: 50,
        hotspots: [
          {
            label: 'Drainage hole',
            tone: 'neutral',
            detail:
              'Excess water must drain straight out of the bottom. Standing water pushes oxygen out of the root zone and triggers root rot.',
          },
          {
            label: '15–20 cm wide',
            tone: 'neutral',
            detail:
              'Move up just one pot size at a time so roots quickly colonize the mix without sitting in soggy, unused compost.',
          },
        ],
      },
      {
        id: 'add-mix',
        title: 'Add a base layer',
        short: 'Add just a few centimetres of fresh potting mix. You need the depth later.',
        detail:
          'Use potting mix, never garden soil — it compacts in pots and drains poorly. The pale flecks are perlite, which keeps the mix airy. Keep this layer shallow so the seedling can go in deep.',
        seconds: 65,
        hotspots: [
          {
            label: 'Fresh potting mix',
            tone: 'neutral',
            detail:
              'Choose light peat-free potting mix blended with perlite so both air and moisture circulate evenly around new roots.',
          },
          {
            label: 'Only a few cm',
            tone: 'neutral',
            detail:
              'Keep the base cushion shallow so the root ball sits low and you have enough room above to bury the bare stem.',
          },
        ],
      },
      {
        id: 'strip-leaves',
        title: 'Strip lower leaves',
        short: 'Pinch off every leaf that would end up buried — the lower third of the stem.',
        detail:
          'Buried leaves rot and invite disease. Pinch each one off cleanly where it meets the stem, using finger and thumb, and keep the healthy cluster at the top.',
        seconds: 60,
        hotspots: [
          {
            label: 'Pinch these off',
            tone: 'warn',
            detail:
              'Snap off lower leaves flush with the stem so no trapped foliage sits below soil level where fungi thrive.',
          },
          {
            label: 'This bare stem gets buried',
            tone: 'neutral',
            detail:
              'Every tiny fuzzy hair along this bare stem can transform into a brand-new anchoring root once covered with damp mix.',
          },
          {
            label: 'Keep the top leaves',
            tone: 'good',
            detail:
              'Leave at least 3–4 healthy upper leaf sets above the soil to keep photosynthesizing and pulling energy downward.',
          },
        ],
      },
      {
        id: 'plant-deep',
        title: 'Plant it deep',
        short:
          'Sit the root ball on the base layer and bury the bare stem right up to the first leaves.',
        detail:
          'A tomato stem grows roots wherever it is buried — the little bumps along it are roots waiting to happen. More roots mean a sturdier plant that copes better with heat and dry spells.',
        seconds: 100,
        tricky: true,
        hotspots: [
          { label: 'Bury it up to the first leaves', tone: 'good' },
          { label: 'New roots grow along the stem', tone: 'good' },
          { label: 'Old soil line', tone: 'neutral' },
        ],
      },
      {
        id: 'backfill',
        title: 'Backfill & firm',
        short: 'Fill around the stem, firm with your fingertips, then top up to 2 cm below the rim.',
        detail:
          'Firming closes air pockets so the roots touch soil. The level drops as you press, so top up afterwards. Fingertips, not fists — you want contact, not compaction. The gap at the top stops water spilling over.',
        seconds: 70,
        hotspots: [
          { label: 'Top up gently', tone: 'neutral' },
          { label: '2 cm below the rim', tone: 'good' },
        ],
      },
      {
        id: 'water',
        title: 'Water it in',
        short: 'Water slowly at the base until it runs out of the drainage hole.',
        detail:
          'A deep first watering settles the soil around the roots. Keep water off the leaves — wet foliage invites blight. After that, let the top couple of centimetres dry out before you water again.',
        seconds: 75,
        hotspots: [
          { label: 'Water at the base', tone: 'good' },
          { label: 'Until it drains', tone: 'neutral' },
        ],
      },
      {
        id: 'sun-support',
        title: 'Sun & support',
        short: 'Give it 6–8 hours of direct sun, and stake it now before the roots spread.',
        detail:
          'Staking later can spear the new roots. Tie the stem loosely in a figure-eight — one loop round the stake, one round the stem — so it can thicken without the twine cutting in.',
        seconds: 75,
        hotspots: [
          { label: 'Stake it now', tone: 'neutral' },
          { label: 'Loose figure-eight tie', tone: 'good' },
          { label: '6–8 h of direct sun', tone: 'good' },
        ],
      },
    ],
    tips: [
      {
        type: 'why',
        title: 'Why bury it?',
        text: 'Tomato stems root wherever they touch moist soil. Burying the bare stem turns it into extra roots — and a sturdier, thirstier-proof plant.',
      },
      {
        type: 'mistake',
        title: 'Only for tomatoes',
        text: 'Most seedlings rot if planted deeper than they grew. Lettuce, basil, cucumbers and squash all stay at their original depth.',
      },
      {
        type: 'tip',
        title: 'No deep pot?',
        text: 'Lay the stem sideways in a shallow trench with just the top showing. It turns upward toward the light within a day or two.',
      },
      {
        type: 'tip',
        title: 'Its final home',
        text: 'When roots show at the drainage hole, move it to a 30–40 cm pot (20 litres or more) or into the ground — burying the stem deeper again.',
      },
      {
        type: 'tip',
        title: 'Harden off first',
        text: 'Going outdoors? Give seedlings a week of a few hours outside each day before transplanting.',
      },
    ],
    materials: [
      { id: 'pot', name: 'Pot', note: '(15–20 cm)' },
      { id: 'soil', name: 'Potting Mix' },
      { id: 'seedling', name: 'Seedling', note: '(Tomato)' },
      { id: 'stake', name: 'Stake', note: '+ soft twine' },
      { id: 'can', name: 'Watering Can' },
      { id: 'gloves', name: 'Gloves', note: '(Optional)' },
    ],
  },
  {
    id: 'strawberries',
    title: 'Strawberry Crowns',
    plant: 'Strawberry',
    level: 'Beginner',
    summary:
      'Bare-root strawberries look like a tangle of roots with a few leaves. Getting the crown height right is the difference between a healthy plant and a rotten one.',
    tricky: 'The crown must sit exactly at soil level — too deep rots, too high dries out.',
    accentHex: '#B83344',
    tintBg: '#FBF0F2',
    steps: [
      {
        id: 'check-plant',
        title: 'Check the plant',
        short: 'Look for a firm, plump crown and pale, springy roots.',
        detail:
          'The crown is the knobbly bit where roots meet leaves — everything grows from it. Bare-root plants arrive dormant, often with no leaves at all, and that is fine. Skip any with a soft, dark or hollow crown, or roots that are dry and brittle.',
        seconds: 45,
        hotspots: [
          { label: 'Firm, plump crown', tone: 'good' },
          { label: 'Pale, springy roots', tone: 'neutral' },
          { label: 'No leaves yet? Still fine', tone: 'neutral' },
        ],
      },
      {
        id: 'soak-roots',
        title: 'Soak the roots',
        short: 'Stand the roots in water for 20–30 minutes before planting.',
        detail:
          'Bare-root plants arrive dry. A short soak rehydrates the roots so they can start growing straight away. Keep the crown above the water, and don’t leave them in for more than a couple of hours.',
        seconds: 50,
        hotspots: [
          { label: 'Soak 20–30 minutes', tone: 'neutral' },
          { label: 'Keep the crown dry', tone: 'good' },
        ],
      },
      {
        id: 'build-mound',
        title: 'Build a mound',
        short: 'Add a base layer, then shape a small cone of soil in the middle.',
        detail:
          'The mound lets the roots spread down and out as they would in the ground, and sets the crown at the right height before you fill in. Use a wide, shallow pot — strawberries root near the surface.',
        seconds: 60,
        hotspots: [
          { label: 'Fresh potting mix', tone: 'neutral' },
          { label: 'A small cone of soil', tone: 'good' },
        ],
      },
      {
        id: 'fan-roots',
        title: 'Fan the roots out',
        short: 'Sit the crown on the peak and drape the roots evenly down the sides.',
        detail:
          'Spread them like a skirt instead of stuffing them into a hole. If any are longer than about 12 cm, trim them so none bend back upward — roots that point up struggle to establish.',
        seconds: 65,
        hotspots: [
          { label: 'Crown on the peak', tone: 'good' },
          { label: 'Drape roots over the mound', tone: 'neutral' },
        ],
      },
      {
        id: 'crown-level',
        title: 'Crown at soil level',
        short: 'Fill until the soil reaches the middle of the crown — no higher, no lower.',
        detail:
          'Bury the crown and it stays wet and rots. Leave it perched high and the top roots dry out. Aim for the soil line halfway up the crown: every root covered, the growing tip clear.',
        seconds: 90,
        tricky: true,
        hotspots: [
          { label: 'Too high — roots dry out', tone: 'warn' },
          { label: 'Just right', tone: 'good' },
          { label: 'Too deep — crown rots', tone: 'warn' },
        ],
      },
      {
        id: 'water-in',
        title: 'Water it in',
        short: 'Water around the crown until it drains, then check it hasn’t sunk.',
        detail:
          'Watering settles the soil. If the crown has dropped below the surface, gently lift the plant and firm a little more soil underneath it.',
        seconds: 55,
        hotspots: [
          { label: 'Around, not on, the crown', tone: 'good' },
          { label: 'Until it drains', tone: 'neutral' },
        ],
      },
      {
        id: 'straw-mulch',
        title: 'Mulch with straw',
        short: 'Tuck straw around the plant, leaving the crown open to the air.',
        detail:
          'Straw holds moisture in and keeps the fruit clean — berries sitting on wet soil rot. Keep it a finger’s width away from the crown. Flowers follow within a few weeks, then the berries.',
        seconds: 55,
        hotspots: [
          { label: 'Keep the crown clear', tone: 'good' },
          { label: 'Berries stay off the soil', tone: 'neutral' },
          { label: 'Flowers first, then fruit', tone: 'neutral' },
        ],
      },
    ],
    tips: [
      {
        type: 'why',
        title: 'Why the crown matters',
        text: 'Leaves, flowers and runners all grow from the crown. Soil packed around its tip traps moisture and invites rot.',
      },
      {
        type: 'mistake',
        title: 'Planting in a hole',
        text: 'Stuffing the roots into a narrow hole bends them upward. A mound keeps them spread and pointing down.',
      },
      {
        type: 'tip',
        title: 'Pinch the first flowers',
        text: 'Remove the flowers for the first few weeks (the whole first summer on June-bearers). The plant builds roots first and crops far better afterwards.',
      },
      {
        type: 'tip',
        title: 'Snip the runners',
        text: 'Cut off runners to keep energy in the berries — or pin one into a small pot to grow a free new plant.',
      },
      {
        type: 'tip',
        title: 'Room to grow',
        text: 'Give each crown about 20 cm of space. A 30 cm pot holds two or three plants.',
      },
    ],
    materials: [
      { id: 'plant', name: 'Bare-root Plant' },
      { id: 'pot', name: 'Wide Pot', note: '(25–30 cm)' },
      { id: 'soil', name: 'Potting Mix' },
      { id: 'jar', name: 'Jar of Water' },
      { id: 'straw', name: 'Straw Mulch' },
      { id: 'can', name: 'Watering Can' },
    ],
  },
  {
    id: 'avocado',
    title: 'Avocado from a Pit',
    plant: 'Avocado',
    level: 'Intermediate',
    summary:
      'Grow a leafy avocado tree from the pit of one you’ve eaten. It’s easy once you know which way up it goes — the hard parts are waiting, and cutting it back.',
    tricky: 'Pointy end up, bottom third in water — then months of patience.',
    accentHex: '#4F6D2F',
    tintBg: '#F1F5EC',
    steps: [
      {
        id: 'clean-pit',
        title: 'Clean the pit',
        short: 'Scoop the pit out with a spoon and rinse off every bit of flesh.',
        detail:
          'Leftover flesh turns mouldy in the water. Don’t dig the pit out with a knife — a deep cut lets rot in. The thin brown skin can stay on.',
        seconds: 45,
        hotspots: [
          { label: 'Rinse off all the flesh', tone: 'neutral' },
          { label: 'Spoon, not a knife', tone: 'good' },
          { label: 'Pit from a ripe avocado', tone: 'neutral' },
        ],
      },
      {
        id: 'find-top',
        title: 'Find the top',
        short: 'The pointy end is the top. Roots grow from the flat end with the pale scar.',
        detail:
          'Some pits are almost round. Look for the flatter, wider end with a pale, rough patch — that is where the root comes out. Keep it facing down.',
        seconds: 40,
        hotspots: [
          { label: 'Pointy end = top', tone: 'good' },
          { label: 'Flat end with pale scar = roots', tone: 'neutral' },
        ],
      },
      {
        id: 'toothpicks',
        title: 'Add three toothpicks',
        short: 'Push three toothpicks in around the middle, at a slight downward angle.',
        detail:
          'Go in about 5 mm — just enough to carry the pit. Angled like this, the pit hangs down into the glass instead of perching on top of it. Space them evenly so it sits level.',
        seconds: 50,
        hotspots: [
          { label: 'Three, evenly spaced', tone: 'neutral' },
          { label: 'Pushed in at a downward angle', tone: 'good' },
        ],
      },
      {
        id: 'in-water',
        title: 'Pointy end up, base in water',
        short: 'Rest it on the glass, pointy end up, with the bottom third underwater.',
        detail:
          'Upside down, the root comes out into dry air and the pit just rots. Only the base needs water — fully submerged, it can’t breathe.',
        seconds: 80,
        tricky: true,
        hotspots: [
          { label: 'Upside down — it won’t sprout', tone: 'warn' },
          { label: 'Pointy end up', tone: 'good' },
          { label: 'Bottom third in water', tone: 'good' },
        ],
      },
      {
        id: 'fresh-water',
        title: 'Fresh water, then wait',
        short: 'Change the water weekly. In 2–8 weeks it splits: a root, then a shoot.',
        detail:
          'Stale water grows bacteria and mould, so rinse the glass each time and keep the base covered. Stand it somewhere warm and bright, out of harsh midday sun, and never let the taproot dry out.',
        seconds: 75,
        hotspots: [
          { label: 'Fresh water every week', tone: 'good' },
          { label: 'Splits in 2–8 weeks', tone: 'neutral' },
          { label: 'Taproot first, then a shoot', tone: 'neutral' },
        ],
      },
      {
        id: 'cut-back',
        title: 'Cut the stem back',
        short: 'When the stem reaches about 15 cm, cut it back by half so it branches.',
        detail:
          'It feels brutal, but an uncut stem grows into one tall, bare stalk. Cut just above a leaf joint with clean scissors. Within a few weeks new shoots break out below the cut.',
        seconds: 55,
        hotspots: [
          { label: 'Cut back by half', tone: 'neutral' },
          { label: 'New side shoots', tone: 'good' },
        ],
      },
      {
        id: 'pot-up',
        title: 'Pot it up',
        short: 'Once it has leafed out again, pot it with the top half of the pit showing.',
        detail:
          'Pull out the toothpicks and set the pit on a little mix in a pot about 25 cm wide with a drainage hole. Fill to halfway up the pit, water deeply, then let the top few centimetres dry out between waterings.',
        seconds: 70,
        hotspots: [
          { label: 'Top half above the soil', tone: 'good' },
          { label: 'Roots spread down', tone: 'neutral' },
        ],
      },
    ],
    tips: [
      {
        type: 'why',
        title: 'Why pointy end up?',
        text: 'The shoot grows from the pointy top and the root from the broad base. Upside down, the root grows into the air and dries out.',
      },
      {
        type: 'mistake',
        title: 'Giving up too early',
        text: 'Some pits take two or three months to split. As long as it’s firm and not mouldy, keep changing the water and wait.',
      },
      {
        type: 'tip',
        title: 'No toothpicks? Use a damp towel',
        text: 'Wrap the clean pit in damp kitchen paper, seal it in a tub and keep it somewhere warm. Check weekly; once the root is 5 cm long, move it to water or straight into a pot.',
      },
      {
        type: 'mistake',
        title: 'Loving it to death',
        text: 'Yellowing leaves on a potted avocado usually mean too much water. Let the pot dry out for a few days before you water again.',
      },
      {
        type: 'tip',
        title: 'Grow it for the leaves',
        text: 'Trees grown from a pit take many years to fruit, if they ever do. Enjoy it as a glossy houseplant, and pinch out the tip every 15 cm of growth to keep it bushy.',
      },
    ],
    materials: [
      { id: 'pit', name: 'Avocado Pit', note: '(from a ripe one)' },
      { id: 'toothpicks', name: 'Toothpicks', note: '(×3)' },
      { id: 'glass', name: 'Glass of Water' },
      { id: 'scissors', name: 'Clean Scissors' },
      { id: 'pot', name: 'Pot', note: '(about 25 cm)' },
      { id: 'soil', name: 'Potting Mix' },
    ],
  },
  {
    id: 'orchids',
    title: 'Repotting Orchids',
    plant: 'Orchid',
    level: 'Intermediate',
    summary:
      'Moth orchids grow on trees in the wild, so their roots need air. Repot every year or two into fresh bark — never soil — and they’ll keep flowering.',
    tricky: 'Use bark, never soil, and leave the silvery air roots alone.',
    accentHex: '#8E4B73',
    tintBg: '#F9F1F6',
    steps: [
      {
        id: 'after-flowering',
        title: 'Repot after flowering',
        short: 'Wait until the last flower drops, then repot while the plant is resting.',
        detail:
          'Repot every one to two years, or sooner if the bark has turned crumbly or roots are spilling over the rim. Spring or early summer is ideal.',
        seconds: 50,
        hotspots: [
          { label: 'Wait for the last flower', tone: 'neutral' },
          { label: 'Roots climbing out', tone: 'neutral' },
        ],
      },
      {
        id: 'ease-out',
        title: 'Ease it out of the old pot',
        short: 'Squeeze the soft pot all round, then lift the orchid out by its base.',
        detail:
          'Water it the day before, or soak the pot for ten minutes: wet roots bend where dry ones snap. Roots cling to the plastic, and squeezing frees them without tearing. Never pull by the leaves.',
        seconds: 60,
        hotspots: [
          { label: 'Squeeze to loosen', tone: 'good' },
          { label: 'Lift by the base, not the leaves', tone: 'warn' },
        ],
      },
      {
        id: 'shake-bark',
        title: 'Shake off the old bark',
        short: 'Gently tease and shake every bit of the old bark from the roots.',
        detail:
          'Old bark breaks down into a soggy mush that holds water against the roots. Rinse the roots under lukewarm water if it won’t come away.',
        seconds: 55,
        hotspots: [
          { label: 'Shake off the old bark', tone: 'neutral' },
          { label: 'Old bark stays soggy', tone: 'warn' },
        ],
      },
      {
        id: 'trim-roots',
        title: 'Trim only dead roots',
        short: 'Snip off roots that are brown, mushy or papery. Keep every firm one.',
        detail:
          'Squeeze each root: healthy ones are firm, silver when dry and green when wet. Dead ones are hollow, mushy or flat. Wipe the blades with rubbing alcohol first, and cut back to firm tissue.',
        seconds: 70,
        hotspots: [
          { label: 'Firm, silvery = healthy', tone: 'good' },
          { label: 'Brown, mushy = trim', tone: 'warn' },
          { label: 'Clean, sharp scissors', tone: 'neutral' },
        ],
      },
      {
        id: 'use-bark',
        title: 'Use bark, never soil',
        short: 'Add a layer of chunky orchid bark to a clear pot with drainage holes.',
        detail:
          'Potting soil packs tight and stays wet, so orchid roots suffocate and rot. Chunky bark lets air reach them. A clear pot lets you see the roots.',
        seconds: 85,
        tricky: true,
        hotspots: [
          { label: 'Soil smothers the roots', tone: 'warn' },
          { label: 'Chunky orchid bark', tone: 'good' },
          { label: 'Clear pot with drainage slots', tone: 'good' },
        ],
      },
      {
        id: 'air-roots',
        title: 'Air roots stay outside',
        short: 'Set it in, fill bark between the roots and leave the air roots out.',
        detail:
          'Keep the base of the leaves level with the top of the bark — never buried. Work bark in between the roots with your fingers or a chopstick, and tap the pot so it settles. Roots that grew outside the pot are adapted to air; don’t force them in.',
        seconds: 75,
        hotspots: [
          { label: 'Air roots stay outside', tone: 'good' },
          { label: 'Crown sits on top', tone: 'neutral' },
          { label: 'Bark between the roots', tone: 'neutral' },
        ],
      },
      {
        id: 'water-silver',
        title: 'Water when roots turn silver',
        short: 'Silver roots mean it’s thirsty. Water the bark until the roots turn green.',
        detail:
          'Water thoroughly and let it drain completely — never leave the pot standing in water. Keep water out of the crown, and wait for silver roots before watering again: usually every week or so.',
        seconds: 60,
        hotspots: [
          { label: 'Silver roots: time to water', tone: 'neutral' },
          { label: 'Water the bark, not the crown', tone: 'warn' },
          { label: 'Green roots: watered', tone: 'good' },
        ],
      },
    ],
    tips: [
      {
        type: 'why',
        title: 'Why bark, not soil?',
        text: 'In the wild, moth orchids cling to tree branches with their roots in open air. Bark keeps that airy, fast-draining feel in a pot.',
      },
      {
        type: 'mistake',
        title: 'Water in the crown',
        text: 'Water sitting where the leaves meet causes crown rot. Water the bark, and dab the crown dry if it gets wet.',
      },
      {
        type: 'tip',
        title: 'Leave the old flower spike',
        text: 'If the spike is still green, cut it just above the second node — it may flower again. Cut brown spikes off at the base.',
      },
      {
        type: 'tip',
        title: 'Soak the bark first',
        text: 'Fresh bark sheds water. Soak it in a bucket for a few hours before potting, then drain it, so it holds some moisture from day one.',
      },
      {
        type: 'tip',
        title: 'Same size pot',
        text: 'Orchids like a snug fit. Choose a pot only slightly larger than the root mass — too much bark stays wet.',
      },
    ],
    materials: [
      { id: 'bark', name: 'Orchid Bark', note: '(chunky)' },
      { id: 'pot', name: 'Clear Pot', note: '(with slots)' },
      { id: 'scissors', name: 'Clean Scissors' },
      { id: 'can', name: 'Watering Can' },
    ],
  },
  {
    id: 'succulents',
    title: 'Succulent Cuttings',
    plant: 'Succulent',
    level: 'Beginner',
    summary:
      'Most rosette succulents grow a whole new plant from a single leaf. The trick is patience: let the broken end dry for days before it touches soil, and barely water at all.',
    tricky: 'Let the broken end dry and seal for days before it touches the soil.',
    accentHex: '#2F7D6B',
    tintBg: '#EDF6F3',
    steps: [
      {
        id: 'choose-leaves',
        title: 'Pick plump lower leaves',
        short: 'Choose firm, plump leaves from the lowest rows of a healthy plant.',
        detail:
          'The bottom leaves are the oldest and come away most easily, and taking them doesn’t spoil the rosette. Skip any that are wrinkled, damaged or soft. Water the plant a day or two before, so the leaves are full and snap off cleanly.',
        seconds: 45,
        hotspots: [
          { label: 'Plump lower leaves', tone: 'good' },
          { label: 'Skip wrinkled ones', tone: 'warn' },
          { label: 'Healthy, watered plant', tone: 'neutral' },
        ],
      },
      {
        id: 'twist-leaf',
        title: 'Twist off a whole leaf',
        short: 'Wiggle each leaf gently side to side until it pops off, base and all.',
        detail:
          'Hold it close to the stem and rock it, don’t pull. A clean break keeps the little heel where it joined the stem: roots and the new plant grow from there. A leaf that tears part-way leaves that heel behind and won’t root.',
        seconds: 55,
        hotspots: [
          { label: 'Rock it, don’t pull', tone: 'neutral' },
          { label: 'Whole base, cleanly off', tone: 'good' },
          { label: 'Torn leaves won’t root', tone: 'warn' },
        ],
      },
      {
        id: 'callus',
        title: 'Let it callus for days',
        short:
          'Leave the leaves on a dry paper towel, out of direct sun, until the broken ends seal over.',
        detail:
          'This takes 3–7 days. A fresh end is an open wound: on damp soil it soaks up water and rots before it can root. Dry, it forms a firm, pale seal. Keep them somewhere bright but shaded, and don’t water them.',
        seconds: 80,
        tricky: true,
        hotspots: [
          { label: 'Fresh end: open and wet', tone: 'warn' },
          { label: 'Sealed, dry end', tone: 'good' },
          { label: '3–7 days, out of direct sun', tone: 'neutral' },
        ],
      },
      {
        id: 'gritty-tray',
        title: 'Fill a tray with gritty mix',
        short: 'Fill a shallow tray with cactus mix and about as much grit again.',
        detail:
          'Succulent roots need air and sharp drainage. Mix cactus & succulent compost roughly half and half with perlite or pumice. A shallow tray with drainage holes dries out quickly between mistings.',
        seconds: 60,
        hotspots: [
          { label: 'Drainage holes', tone: 'good' },
          { label: 'Cactus mix + grit (50/50)', tone: 'neutral' },
        ],
      },
      {
        id: 'lay-on-top',
        title: 'Lay them on top',
        short: 'Set each leaf on the mix with its sealed end just touching. Don’t bury it.',
        detail:
          'The roots find the soil by themselves. A buried end stays wet and rots. Lay the leaves flat, or tip the end down slightly, leave a little space between them, and keep the tray in bright, indirect light. Leave the torn leaf out.',
        seconds: 55,
        hotspots: [
          { label: 'On top, not buried', tone: 'good' },
          { label: 'Sealed end touches the mix', tone: 'neutral' },
          { label: 'Bright, indirect light', tone: 'neutral' },
        ],
      },
      {
        id: 'mist-only',
        title: 'Mist, don’t water',
        short: 'Mist the surface lightly whenever it dries out. Roots appear in 2–4 weeks.',
        detail:
          'Until they have roots, the leaves live on the water stored inside them, and soaking the mix only rots them. A light mist every few days keeps the surface just damp enough to coax roots out. Once pink roots show, cover them with a pinch of mix.',
        seconds: 65,
        hotspots: [
          { label: 'A light mist when dry', tone: 'good' },
          { label: 'No soaking yet', tone: 'warn' },
          { label: 'Pink roots in 2–4 weeks', tone: 'neutral' },
        ],
      },
      {
        id: 'wait-rosette',
        title: 'Wait for the rosette',
        short: 'A tiny rosette grows at the base. Leave the old leaf on until it shrivels away.',
        detail:
          'New plants appear in 4–8 weeks. The old leaf feeds the baby and slowly withers, so don’t pull it off while it’s still plump. Once it has dried up, pot each little plant on its own and water it like a grown succulent: soak, then let it dry out completely.',
        seconds: 70,
        hotspots: [
          { label: 'New rosette in 4–8 weeks', tone: 'good' },
          { label: 'Old leaf shrivels: leave it on', tone: 'neutral' },
        ],
      },
    ],
    tips: [
      {
        type: 'why',
        title: 'Why wait for a callus?',
        text: 'The broken end is an open wound. Left to dry, it seals over and can root safely; put straight onto damp soil, it soaks up water and rots first.',
      },
      {
        type: 'mistake',
        title: 'Burying the leaf',
        text: 'A buried end stays wet and rots. Lay the leaves on top of the mix: the roots turn down into it by themselves.',
      },
      {
        type: 'tip',
        title: 'Take a few spares',
        text: 'Not every leaf makes it. Some simply shrivel without rooting, so start with more leaves than you need.',
      },
      {
        type: 'mistake',
        title: 'Too much sun too soon',
        text: 'Without roots, a leaf can’t replace the water it loses. Keep the tray bright but out of direct sun until the new rosettes are growing well.',
      },
      {
        type: 'tip',
        title: 'Which succulents work?',
        text: 'Echeveria, Graptopetalum, Pachyphytum and most Sedum root readily from a leaf. Aloe, Agave and most cacti don’t: grow those from offsets instead.',
      },
    ],
    materials: [
      { id: 'succulent', name: 'Succulent', note: '(healthy)' },
      { id: 'towel', name: 'Paper Towel' },
      { id: 'tray', name: 'Shallow Tray', note: '(with holes)' },
      { id: 'cactus', name: 'Cactus Mix' },
      { id: 'perlite', name: 'Perlite or Pumice' },
      { id: 'mister', name: 'Spray Bottle' },
    ],
  },
  {
    id: 'lavender',
    title: 'Lavender that Lasts',
    plant: 'Lavender',
    level: 'Intermediate',
    summary:
      'Lavender grows wild on dry, stony hillsides, and that is what it wants in a pot: full sun, a gritty mix that drains in seconds, very little water, and a trim every summer so it stays a neat, leafy mound instead of a woody sprawl.',
    tricky: 'Gritty soil and very little water — kindness kills lavender.',
    accentHex: '#635699',
    tintBg: '#F3F1FA',
    steps: [
      {
        id: 'sunny-spot',
        title: 'Choose a sunny spot',
        short:
          'Lavender needs at least six hours of direct sun a day: a south-facing patio, sill or balcony.',
        detail:
          'In shade it grows leggy, flops open and hardly flowers. Pick a terracotta pot with a big drainage hole, only a few centimetres wider than the root ball: clay breathes and dries out quickly. Stand it on pot feet so water can always run away.',
        seconds: 50,
        hotspots: [
          { label: 'Six hours of direct sun', tone: 'good' },
          { label: 'Terracotta dries out fast', tone: 'neutral' },
          { label: 'Raised on pot feet', tone: 'good' },
        ],
      },
      {
        id: 'grit',
        title: 'Mix in plenty of grit',
        short:
          'Stir about one part horticultural grit into two parts compost, then put a layer in the pot.',
        detail:
          'Wet roots, not cold, are what kill lavender, above all in a rainy winter. Grit opens the mix up so water runs straight through. Mix it right through the compost: a layer of gravel or crocks at the bottom only holds water above it, it doesn’t drain the pot.',
        seconds: 75,
        tricky: true,
        hotspots: [
          { label: 'One part grit to two of compost', tone: 'neutral' },
          { label: 'Grit all the way through', tone: 'good' },
          { label: 'No gravel layer at the bottom', tone: 'warn' },
        ],
      },
      {
        id: 'plant-high',
        title: 'Plant it slightly high',
        short: 'Set the root ball so its top sits about 2 cm above the mix, then fill in around it.',
        detail:
          'Tease out any roots circling the bottom of the root ball first. Sitting a little proud, the woody base stays out of the wet: water runs away from the stem instead of pooling round it. Slope the mix gently down from the root ball to the rim and firm it lightly.',
        seconds: 70,
        hotspots: [
          { label: 'About 2 cm above the mix', tone: 'good' },
          { label: 'Sloping away from the stem', tone: 'neutral' },
          { label: 'Circling roots teased out', tone: 'neutral' },
        ],
      },
      {
        id: 'grit-mulch',
        title: 'Mulch with grit, not bark',
        short: 'Spread a layer of grit or fine gravel over the mix, right up to the stem.',
        detail:
          'A stony top layer keeps the crown and the lowest leaves dry, reflects warmth back up into the plant and keeps weeds down. Bark or compost mulch holds moisture against the stem, which is just what lavender can’t stand.',
        seconds: 50,
        hotspots: [
          { label: 'Grit keeps the base dry', tone: 'good' },
          { label: 'No bark against the stem', tone: 'warn' },
        ],
      },
      {
        id: 'water-rarely',
        title: 'Water in, then rarely',
        short:
          'Soak it once so the mix settles round the roots, then water only when it is dry a finger’s depth down.',
        detail:
          'The water should run straight out of the bottom: never leave the pot standing in a saucer of it. In its first summer, water about once a week in dry spells; after that, only when the mix is dry 3 cm down, and hardly at all in winter. No plant food: it flowers best in lean soil.',
        seconds: 70,
        hotspots: [
          { label: 'Soak it once to settle it', tone: 'neutral' },
          { label: 'Drains away: never sits in water', tone: 'warn' },
          { label: 'Dry 3 cm down? Then water', tone: 'good' },
        ],
      },
      {
        id: 'flowers',
        title: 'Let it flower',
        short: 'Spikes rise above the leaves from early summer and open from the bottom up.',
        detail:
          'Keep the pot in full sun and leave it alone: no feeding, and water only when it is dry. To dry some for the house, cut stems early in the day once the first few flowers on the spike have opened, and hang them upside down somewhere airy.',
        seconds: 55,
        hotspots: [
          { label: 'Flowers from early summer', tone: 'good' },
          { label: 'Cut to dry as first ones open', tone: 'neutral' },
        ],
      },
      {
        id: 'prune',
        title: 'Prune after flowering',
        short:
          'When the flowers fade, cut off the stalks and about a third of the leafy growth, shaping a neat dome.',
        detail:
          'A trim every year, in late summer, keeps it compact and leafy and stops it going woody and splitting open. Cut every flower stalk off, then clip over the plant, always leaving some green leaves on each stem: lavender rarely grows back from bare, old wood.',
        seconds: 75,
        hotspots: [
          { label: 'Every faded stalk cut off', tone: 'neutral' },
          { label: 'A third off, into a dome', tone: 'good' },
          { label: 'Never into bare old wood', tone: 'warn' },
        ],
      },
    ],
    tips: [
      {
        type: 'why',
        title: 'Why so much grit?',
        text: 'Lavender comes from dry, stony Mediterranean slopes. It survives hard frost, but not roots sitting in cold, wet compost: that is how most potted lavender dies over winter.',
      },
      {
        type: 'mistake',
        title: 'Kindness kills it',
        text: 'Rich compost, plant food and frequent watering give soft, floppy growth, fewer flowers and a short life. Keep it lean, sunny and on the dry side.',
      },
      {
        type: 'mistake',
        title: 'Cutting into old wood',
        text: 'Bare, woody stems seldom sprout again. Leave a few centimetres of green growth on every stem you cut, and never trim it down to the wood.',
      },
      {
        type: 'tip',
        title: 'Which lavender for pots?',
        text: 'Compact English lavenders such as ‘Hidcote’ and ‘Munstead’ are the hardiest and stay neat. French lavender is showier but needs a frost-free winter.',
      },
      {
        type: 'tip',
        title: 'Pot it on, not up',
        text: 'Move it to a pot one size bigger every couple of years, in spring, with fresh gritty mix. A plant that has gone woody and bare in the middle is best replaced.',
      },
    ],
    materials: [
      { id: 'lavender', name: 'Lavender', note: '(young plant)' },
      { id: 'pot', name: 'Clay Pot', note: '+ pot feet' },
      { id: 'compost', name: 'Peat-free Compost' },
      { id: 'grit', name: 'Horticultural Grit' },
      { id: 'scissors', name: 'Sharp Scissors' },
      { id: 'can', name: 'Watering Can' },
    ],
  },
  {
    id: 'peppers',
    title: 'Planting Peppers',
    plant: 'Pepper',
    level: 'Intermediate',
    summary:
      'Unlike tomatoes, peppers hate cold soil and should never be buried deep. Warm roots, even moisture, and steady support bring heavy harvests.',
    tricky: 'Keep the stem at the exact same soil height — never bury it deep.',
    accentHex: '#C2591A',
    tintBg: '#FDF1E7',
    steps: [
      {
        id: 'warm-pot',
        title: 'Wait for warm soil',
        short: 'Use a 20–25 cm terracotta or fabric pot with crisp drainage in a warm, sunny spot.',
        detail:
          'Peppers sulk and stall in cold compost below 18°C. Set the filled pot in full sun for a day or two before transplanting so the root zone feels gently warm to the touch.',
        seconds: 45,
        hotspots: [
          {
            label: '20–25 cm deep pot',
            tone: 'neutral',
            detail:
              'Gives the branching taproot room to anchor without holding excessive cold, wet compost around a young plant.',
          },
          {
            label: 'Drainage hole',
            tone: 'good',
            detail:
              'Peppers drop flowers rapidly when roots sit waterlogged. Free drainage keeps oxygen circulating.',
          },
        ],
      },
      {
        id: 'fill-mix',
        title: 'Fill with balanced mix',
        short: 'Blend peat-free potting mix with a handful of compost — skip heavy high-nitrogen feeds.',
        detail:
          'Too much nitrogen makes peppers grow lush, leafy bushes with almost no fruit. A balanced organic compost base feeds steady stems and early flower buds.',
        seconds: 50,
        hotspots: [
          {
            label: 'Airy potting mix',
            tone: 'good',
            detail:
              'Loosen any clumps and mix in perlite or grit so water moves evenly past the roots.',
          },
          {
            label: 'Go easy on nitrogen',
            tone: 'warn',
            detail:
              'Over-feeding produces dark floppy leaves at the expense of blossoms and pods.',
          },
        ],
      },
      {
        id: 'same-level',
        title: 'Match the old soil line',
        short: 'Plant at the exact depth it grew in the nursery pot — do not bury the stem.',
        detail:
          'This is the opposite of tomatoes: pepper stems do not easily root along the bark and can rot if buried under damp compost. Keep the stem collar crisp and level with the surface.',
        seconds: 60,
        tricky: true,
        hotspots: [
          {
            label: 'Keep stem level',
            tone: 'good',
            detail:
              'Line the top of the root ball flush with the fresh mix so air keeps the stem collar dry and rot-free.',
          },
          {
            label: 'Never bury deep',
            tone: 'warn',
            detail:
              'Unlike tomatoes, wet soil packed against a young pepper stem encourages collar rot and stunted growth.',
          },
        ],
      },
      {
        id: 'pinch-first-bud',
        title: 'Pinch the crown bud',
        short: 'Nip off the very first central flower bud to trigger stronger branching.',
        detail:
          'If a young pepper puts all its energy into one early fruit, the whole plant stays small. Pinching just the first bud in the main fork redirects energy into a wider, higher-yielding canopy.',
        seconds: 55,
        hotspots: [
          {
            label: 'Pinch first fork bud',
            tone: 'good',
            detail:
              'Use clean fingers or snips to remove the single central bud so the plant branches into two or three sturdy leaders.',
          },
          {
            label: 'Keep healthy leaves',
            tone: 'neutral',
            detail:
              'Leave the broad lower foliage intact — those leaves act as solar panels powering early root growth.',
          },
        ],
      },
      {
        id: 'water-warmly',
        title: 'Water deeply, never soggy',
        short: 'Soak gently at the base until it drains, then wait until the top 2 cm feel dry.',
        detail:
          'Wild swings between bone-dry and soaked soil trigger blossom-end rot. Morning base watering with lukewarm water keeps the root zone evenly moist without chilling the plant or wetting foliage.',
        seconds: 50,
        hotspots: [
          {
            label: 'Water at the base',
            tone: 'good',
            detail:
              'Keeping leaves dry helps prevent bacterial leaf spot and fungal mildew in humid weather.',
          },
          {
            label: 'Even moisture prevents rot',
            tone: 'neutral',
            detail:
              'Consistent soil moisture lets roots carry calcium steadily into every developing pepper pod.',
          },
        ],
      },
      {
        id: 'stake-mulch',
        title: 'Stake & mulch lightly',
        short: 'Add a slim cane before fruit weighs branches down, and tuck in a thin layer of straw.',
        detail:
          'Pepper branches turn brittle once loaded with glossy pods. Set the cane now while roots are shallow, tie loosely in a figure-8, and add light mulch to lock in warmth and moisture.',
        seconds: 55,
        hotspots: [
          {
            label: 'Slim support cane',
            tone: 'good',
            detail:
              'Tie main stems loosely so they flex slightly in wind without snapping under heavy fruit.',
          },
          {
            label: 'Thin straw mulch',
            tone: 'neutral',
            detail:
              'Moderates soil temperature swings and slows evaporation during hot sunny spells.',
          },
        ],
      },
    ],
    tips: [
      {
        type: 'mistake',
        title: 'Planting peppers like tomatoes',
        text: 'Tomatoes love being buried deep. Peppers do not — keep their stem collar level with the soil surface to prevent stem rot.',
      },
      {
        type: 'why',
        title: 'Why warm soil matters',
        text: 'Peppers evolved in warm tropical regions. When night soil drops below 15°C, roots pause nutrient uptake and leaves turn pale yellow.',
      },
      {
        type: 'tip',
        title: 'Switch feed once flowers appear',
        text: 'As soon as buds open, feed lightly with organic potassium-rich options like kelp meal or wood ash tea to support pod set.',
      },
      {
        type: 'tip',
        title: 'Full sun boosts sweetness',
        text: 'Aim for 6–8 hours of direct sun. More light turns green peppers red, orange, or yellow with much richer flavor.',
      },
    ],
    materials: [
      { id: 'pepper', name: 'Pepper Seedling', note: '(bell or chili)' },
      { id: 'pot', name: '20–25 cm Pot', note: 'with drainage' },
      { id: 'mix', name: 'Peat-free Mix', note: '+ compost' },
      { id: 'cane', name: 'Bamboo Cane', note: '+ soft twine' },
      { id: 'straw', name: 'Straw Mulch' },
      { id: 'can', name: 'Watering Can' },
    ],
  },
  {
    id: 'basil',
    title: 'Pinching Basil',
    plant: 'Basil',
    level: 'Beginner',
    summary:
      'One supermarket basil pot can turn into a bushy kitchen hedge all summer — if you know where to pinch and how to keep flower spikes away.',
    tricky: 'Always pinch right above a pair of leaves, never just pluck single big leaves.',
    accentHex: '#2E7D32',
    tintBg: '#EBF5EC',
    steps: [
      {
        id: 'divide-clump',
        title: 'Give crowded stems space',
        short: 'Divide dense grocery-pot clumps into a few small groups in a wide, airy pot.',
        detail:
          'Supermarket basil often packs 20+ seedlings into one tiny pot, starving roots and blocking airflow. Gently separate into 3–4 clusters so every stem catches sunlight and dries fast.',
        seconds: 50,
        hotspots: [
          {
            label: 'Separate dense roots',
            tone: 'good',
            detail:
              'Spreading seedlings out prevents root competition and drastically reduces downy mildew and stem rot.',
          },
          {
            label: 'Wide breathable pot',
            tone: 'neutral',
            detail:
              'Clay pots let excess moisture evaporate sideways while keeping warm roots happy.',
          },
        ],
      },
      {
        id: 'fresh-mix',
        title: 'Set in rich warm mix',
        short: 'Fill with light, fertile potting mix kept level 2 cm below the pot rim.',
        detail:
          'Basil loves gentle moisture and soft, humus-rich compost — never dense cold garden clay. Leave a small watering gap at the rim so water soaks evenly into the soil.',
        seconds: 40,
        hotspots: [
          {
            label: '2 cm rim gap',
            tone: 'neutral',
            detail:
              'Prevents water and compost from spilling over the side during morning watering.',
          },
          {
            label: 'Humus-rich potting mix',
            tone: 'good',
            detail:
              'Supports tender leaf growth and sweet aromatic essential oils all season.',
          },
        ],
      },
      {
        id: 'find-node',
        title: 'Spot the leaf-node pair',
        short: 'Look for two tiny side shoots tucked above a pair of opposite leaves.',
        detail:
          'Each leaf junction (node) hides two dormant buds waiting to become full new branches. Finding that exact node before cutting is the secret to doubling your harvest every week.',
        seconds: 55,
        hotspots: [
          {
            label: 'Two side buds here',
            tone: 'good',
            detail:
              'When you snip just above this leaf pair, both tiny buds surge outward into two bushy stems.',
          },
          {
            label: 'Leave lower pairs',
            tone: 'neutral',
            detail:
              'Never strip the bottom leaves off — they keep the main stem strong and feeding the new shoots.',
          },
        ],
      },
      {
        id: 'pinch-above',
        title: 'Pinch right above the node',
        short: 'Snip cleanly 5 mm above the leaf pair to turn one tall stem into two.',
        detail:
          'Plucking random leaves leaves bare sticks that eventually bolt. Clipping the central growing tip right above a node keeps basil short, fragrant, and overflowing with fresh leaves.',
        seconds: 60,
        tricky: true,
        hotspots: [
          {
            label: 'Cut 5 mm above node',
            tone: 'good',
            detail:
              'A crisp cut just above the pair avoids damaging the side buds while leaving no long stub to rot.',
          },
          {
            label: 'Stop flower spikes early',
            tone: 'warn',
            detail:
              'Once basil flowers, it puts energy into seeds and the leaves turn bitter and woody.',
          },
        ],
      },
      {
        id: 'water-mornings',
        title: 'Water roots each morning',
        short: 'Soak the compost in the morning when the top feels lightly dry — keep leaves dry.',
        detail:
          'Warm daytime air dries any stray splashes while keeping stems crisp. Evening overhead watering leaves dark chilly droplets overnight, which invites basil downy mildew.',
        seconds: 45,
        hotspots: [
          {
            label: 'Morning base water',
            tone: 'good',
            detail:
              'Gives thirsty leaves hydration before midday heat without fostering overnight leaf wetness.',
          },
          {
            label: 'Keep leaves dry',
            tone: 'warn',
            detail:
              'Wet shaded basil foliage is the number one trigger for yellowing downy mildew.',
          },
        ],
      },
      {
        id: 'sun-harvest',
        title: 'Bright sun & weekly harvest',
        short: 'Give 6 hours of warm sunlight and harvest a third of the tips every week.',
        detail:
          'Regular pinching slows flowering and keeps new leaves sweet and tender. Never take more than a third of the plant at once so roots always recover briskly.',
        seconds: 45,
        hotspots: [
          {
            label: '6+ hours warm sun',
            tone: 'good',
            detail:
              'Warm sunshine intensifies the fragrant essential oils that give sweet basil its classic flavor.',
          },
          {
            label: 'Never cut more than 1/3',
            tone: 'neutral',
            detail:
              'Leaves enough canopy to keep photosynthesizing quickly after every harvest.',
          },
        ],
      },
    ],
    tips: [
      {
        type: 'why',
        title: 'Why pinching doubles your crop',
        text: 'Every growing tip releases a hormone that stops lower buds from sprouting. Snipping the tip releases both side buds immediately.',
      },
      {
        type: 'mistake',
        title: 'Chilling basil in the cold',
        text: 'Basil turns black below 8°C — even on a cool windowsill. Bring pots indoors overnight in early spring or late autumn.',
      },
      {
        type: 'tip',
        title: 'Prevent downy mildew organically',
        text: 'Give stems good spacing, water soil in the morning, and rotate fresh airflow across indoor shelves.',
      },
    ],
    materials: [
      { id: 'basil', name: 'Basil Plant', note: '(young clump)' },
      { id: 'pot', name: 'Wide Clay Pot', note: 'with drainage' },
      { id: 'mix', name: 'Fertile Potting Mix' },
      { id: 'snips', name: 'Clean Snips' },
      { id: 'can', name: 'Watering Can' },
    ],
  },
  {
    id: 'carrots',
    title: 'Sowing Carrots',
    plant: 'Carrot',
    level: 'Beginner',
    summary:
      'Carrots grow straight and sweet when left undisturbed in deep, stone-free mix. Never transplant a carrot taproot — sow direct where it will mature.',
    tricky: 'Sow direct in deep, loose mix and thin early — never transplant taproots.',
    accentHex: '#D96B1C',
    tintBg: '#FDF2E9',
    steps: [
      {
        id: 'deep-pot',
        title: 'Pick a deep container',
        short: 'Choose a pot at least 25–30 cm deep with open drainage holes.',
        detail:
          'Even compact round or finger carrots quickly hit the bottom of shallow trays and fork sideways. Deeper containers also hold more even moisture so roots don’t crack.',
        seconds: 45,
        hotspots: [
          {
            label: '25–30 cm deep',
            tone: 'good',
            detail:
              'Gives the single taproot plenty of unobstructed runway to grow straight and sweet.',
          },
          {
            label: 'Drainage hole',
            tone: 'neutral',
            detail:
              'Carrots split or rot in soggy bottoms; excess water must escape freely.',
          },
        ],
      },
      {
        id: 'sieve-mix',
        title: 'Sieve out stones & lumps',
        short: 'Fill with ultra-fine, stone-free potting mix blended with a touch of fine sand.',
        detail:
          'Any pebble, stick, or dense lump forces a young carrot tip to split into twisted legs. Skip fresh manure too — rich nitrogen causes hairy, forked roots.',
        seconds: 55,
        tricky: true,
        hotspots: [
          {
            label: 'Stone-free fine mix',
            tone: 'good',
            detail:
              'Light, fluffy soil lets slender roots push downward smoothly with zero branching.',
          },
          {
            label: 'No fresh manure',
            tone: 'warn',
            detail:
              'Too much raw nitrogen makes huge leafy tops and stubby, forked roots.',
          },
        ],
      },
      {
        id: 'shallow-sow',
        title: 'Sow tiny seeds shallow',
        short: 'Scatter seeds thinly and dust with just 5 mm of fine sifted compost.',
        detail:
          'Carrot seeds are tiny and take 10–21 days to sprout. Bury them too deep and they run out of energy before reaching sunlight; press gently for firm seed-to-soil contact.',
        seconds: 50,
        hotspots: [
          {
            label: 'Only 5 mm deep',
            tone: 'good',
            detail:
              'A whisper-thin cover keeps seeds damp without blocking delicate first shoots.',
          },
          {
            label: 'Never transplant',
            tone: 'warn',
            detail:
              'Moving carrot seedlings bends the fragile taproot and ruins straight root shape.',
          },
        ],
      },
      {
        id: 'damp-surface',
        title: 'Keep surface damp to sprout',
        short: 'Mist gently daily so the top crust never dries out during the 2-week wait.',
        detail:
          'A single dry, sunny afternoon can dry the top 5 mm and halt germination. Light misting avoids washing tiny seeds into clumps at one edge of the pot.',
        seconds: 45,
        hotspots: [
          {
            label: 'Gentle mist only',
            tone: 'good',
            detail:
              'Heavy streams from a spout displace lightweight seeds before they anchor.',
          },
          {
            label: 'Never let crust dry',
            tone: 'neutral',
            detail:
              'A damp board or linen cloth over the rim until sprouting locks in steady humidity.',
          },
        ],
      },
      {
        id: 'thin-early',
        title: 'Thin feathery seedlings',
        short: 'Snip crowded sprouts at soil level so survivors sit 4–5 cm apart.',
        detail:
          'Always use small scissors instead of pulling extras — tugging loosens the roots of the carrots you want to keep. Do this in the calm evening so the sweet scent fades before carrot flies notice.',
        seconds: 55,
        hotspots: [
          {
            label: '4–5 cm spacing',
            tone: 'good',
            detail:
              'Crowded carrots twist together and stay pencil-thin; spacing lets shoulders plump up.',
          },
          {
            label: 'Snip, don’t pull',
            tone: 'warn',
            detail:
              'Pulling disturbs neighboring roots and releases scent that attracts carrot rust fly.',
          },
        ],
      },
      {
        id: 'cover-shoulders',
        title: 'Cover shoulders & harvest',
        short: 'Tuck fine soil over peeking orange shoulders so tops stay sweet, not green.',
        detail:
          'Sunlight turns exposed carrot crowns bitter and green. Lightly earth up the surface as roots swell, keep watering steady, and harvest once shoulders reach thumb width.',
        seconds: 50,
        hotspots: [
          {
            label: 'Hide exposed shoulders',
            tone: 'good',
            detail:
              'A thin blanket of compost stops green bitter crowns from forming in direct sun.',
          },
          {
            label: 'Steady deep moisture',
            tone: 'neutral',
            detail:
              'Consistent moisture prevents cracking and develops crisp, sweet texture.',
          },
        ],
      },
    ],
    tips: [
      {
        type: 'why',
        title: 'Why carrots fork',
        text: 'Forked or twisted roots almost always trace back to stones, compacted clay, transplanting, or heavy fresh manure in the pot.',
      },
      {
        type: 'mistake',
        title: 'Giving up too early',
        text: 'Carrots germinate slowly — often 14 to 21 days in cool spring weather. Keep misting the top layer even when nothing appears yet.',
      },
      {
        type: 'tip',
        title: 'Pick short varieties for pots',
        text: 'Round ‘Paris Market’ and stubby ‘Nantes’ varieties thrive in patio containers with minimal risk of hitting bottom.',
      },
    ],
    materials: [
      { id: 'seeds', name: 'Carrot Seeds', note: '(short/Nantes type)' },
      { id: 'pot', name: 'Deep Pot', note: '25–30 cm tall' },
      { id: 'mix', name: 'Sifted Fine Mix', note: '+ fine sand' },
      { id: 'mister', name: 'Mist Bottle' },
      { id: 'snips', name: 'Thinning Scissors' },
    ],
  },
  {
    id: 'seed_starting',
    title: 'Starting from Seeds',
    plant: 'Seeds',
    level: 'Beginner',
    summary:
      'Strong transplants start in clean, fine seed-starting mix. Follow the 2× depth rule, keep warmth steady, and move seedlings into bright light the instant they sprout.',
    tricky: 'Bury each seed only twice as deep as it is thick — never too deep.',
    accentHex: '#4E7C2E',
    tintBg: '#EEF5E8',
    steps: [
      {
        id: 'pre-moisten',
        title: 'Pre-moisten sterile mix',
        short: 'Use fine, peat-free seed compost dampened like a wrung-out sponge.',
        detail:
          'Dry seed mix repels water and floats tiny seeds away. Mix lukewarm water into a bowl of fine compost until squeezing a handful releases a drop or two — damp, never soggy.',
        seconds: 45,
        hotspots: [
          {
            label: 'Fine sterile mix',
            tone: 'good',
            detail:
              'Heavy garden soil compacts in small cells and can carry damping-off fungi that topple young stems.',
          },
          {
            label: 'Damp, not soggy',
            tone: 'neutral',
            detail:
              'Seeds need both oxygen and moisture to wake up; soaking cells pushes out vital air pockets.',
          },
        ],
      },
      {
        id: 'sow-2x',
        title: 'Follow the 2× depth rule',
        short: 'Press seeds gently to twice their thickness; leave light-loving seeds on top.',
        detail:
          'A tiny lettuce or basil seed holds barely enough stored food to push through 3 mm of mix, while a plump pea or squash seed easily climbs from 2 cm down.',
        seconds: 55,
        tricky: true,
        hotspots: [
          {
            label: '2× seed thickness',
            tone: 'good',
            detail:
              'Too deep starves the sprout of energy before reaching sunlight; too shallow dries out quickly.',
          },
          {
            label: 'Label every row',
            tone: 'neutral',
            detail:
              'Many sprouts look identical when their first pair of seed leaves open.',
          },
        ],
      },
      {
        id: 'dome-warmth',
        title: 'Trap gentle warmth',
        short: 'Cover the tray lightly with a vented dome until green loops appear.',
        detail:
          'Most vegetable seeds sprout fastest around 20–24°C. Once half the cells show green hooks, lift the dome immediately so trapped humidity does not rot soft stems.',
        seconds: 45,
        hotspots: [
          {
            label: 'Remove dome once sprouted',
            tone: 'warn',
            detail:
              'Leaving a humid lid over open seedlings triggers damping-off fungal collapse overnight.',
          },
          {
            label: 'Gentle bottom warmth',
            tone: 'good',
            detail:
              'Consistent soil warmth speeds germination by several days without baking the tray.',
          },
        ],
      },
      {
        id: 'bright-light',
        title: 'Give immediate bright light',
        short: 'Move sprouted cells into bright light so stems stay short and stocky.',
        detail:
          'Weak windowsill light causes seedlings to stretch tall, pale, and floppy as they race toward the glass. Strong overhead light builds thick, resilient stems.',
        seconds: 50,
        hotspots: [
          {
            label: 'Bright close light',
            tone: 'good',
            detail:
              'Turn trays a quarter-turn every morning if relying on a sunny window so sprouts grow straight.',
          },
          {
            label: 'Avoid leggy stems',
            tone: 'warn',
            detail:
              'Tall pale seedlings snap easily during transplanting and struggle to support heavy crops.',
          },
        ],
      },
      {
        id: 'bottom-water',
        title: 'Water from below',
        short: 'Set the tray in shallow water for 10 minutes, then drain the excess.',
        detail:
          'Overhead streams flatten fragile stems and splash spores across soil. Bottom watering encourages roots to reach downward toward moisture and keeps leaves dry.',
        seconds: 45,
        hotspots: [
          {
            label: 'Bottom soak tray',
            tone: 'good',
            detail:
              'Capillary action pulls water evenly upward without washing away fine seed compost.',
          },
          {
            label: 'Drain extra water',
            tone: 'neutral',
            detail:
              'Never leave cells sitting in standing water for more than 15 minutes.',
          },
        ],
      },
      {
        id: 'prick-out',
        title: 'Handle by seed leaves',
        short: 'Once true leaves appear, lift gently holding a leaf — never squeeze the stem.',
        detail:
          'A seedling can always grow another leaf if one tears, but a bruised stem kills the entire plant. Tease roots out with a wooden stick and harden off outdoors over a week.',
        seconds: 60,
        hotspots: [
          {
            label: 'Hold by a leaf',
            tone: 'good',
            detail:
              'Pinching the delicate stem crushes the tiny water vessels feeding the whole seedling.',
          },
          {
            label: 'Harden off slowly',
            tone: 'neutral',
            detail:
              'Introduce outdoor sun and breeze gradually over 7 days before permanent planting.',
          },
        ],
      },
    ],
    tips: [
      {
        type: 'why',
        title: 'Cotyledons vs. true leaves',
        text: 'The very first smooth leaves are food packs (cotyledons). Wait until the second, shaped pair of true leaves opens before potting on.',
      },
      {
        type: 'mistake',
        title: 'Overcrowding seedlings',
        text: 'Sow 2–3 seeds per cell, then snip the weaker ones with scissors so the strongest seedling gets full root space.',
      },
      {
        type: 'tip',
        title: 'Gentle breeze strengthens stems',
        text: 'Brushing your hand softly across trays once a day mimics wind and signals sprouts to build thicker stalks.',
      },
    ],
    materials: [
      { id: 'seeds', name: 'Fresh Seeds' },
      { id: 'tray', name: 'Seed Cell Tray', note: '+ drain tray' },
      { id: 'mix', name: 'Seed-Starting Mix' },
      { id: 'dome', name: 'Clear Humidity Dome' },
      { id: 'labels', name: 'Plant Labels' },
    ],
  },
  {
    id: 'propagating',
    title: 'Propagating Cuttings',
    plant: 'Cuttings',
    level: 'Beginner',
    summary:
      'Multiply herbs, pothos, and softwood shrubs for free from a single stem. The entire secret lies right underneath a swollen leaf node.',
    tricky: 'Cut cleanly 5 mm below a node and strip every leaf that would touch water.',
    accentHex: '#1F7A68',
    tintBg: '#E8F5F1',
    steps: [
      {
        id: 'choose-stem',
        title: 'Pick a healthy non-flowering stem',
        short: 'Choose a firm green stem tip 10–12 cm long with no flower buds.',
        detail:
          'Flowering shoots send energy into petals instead of new roots. Look for flexible young growth on the outside of the mother plant, ideally clipped first thing in the morning.',
        seconds: 45,
        hotspots: [
          {
            label: 'Non-flowering tip',
            tone: 'good',
            detail:
              'Vegetative tips hold higher natural rooting hormones and establish far faster than blooming stems.',
          },
          {
            label: 'Clean sterilized blade',
            tone: 'neutral',
            detail:
              'A crisp cut heals cleanly without crushing soft stem fibers or spreading pathogens.',
          },
        ],
      },
      {
        id: 'cut-below-node',
        title: 'Cut cleanly below a node',
        short: 'Slice at a gentle 45° angle just 5 mm below a leaf junction (node).',
        detail:
          'Roots emerge almost exclusively from the ring of meristem tissue at each node — not from bare stem sections between leaves. That clean angled cut boosts water uptake.',
        seconds: 55,
        tricky: true,
        hotspots: [
          {
            label: 'Cut 5 mm below node',
            tone: 'good',
            detail:
              'Roots burst directly from the swollen node tissue; leaving a long tail below it only invites rot.',
          },
          {
            label: '45° angled slice',
            tone: 'neutral',
            detail:
              'Exposes slightly more stem surface for steady hydration while roots form.',
          },
        ],
      },
      {
        id: 'strip-lowers',
        title: 'Strip submerged leaves',
        short: 'Pinch off lower leaves so only 2–3 top leaves remain above the water line.',
        detail:
          'Leaves submerged underwater decay rapidly and foul the jar with bacteria. Fewer top leaves also reduce moisture loss while the cutting has no roots yet.',
        seconds: 50,
        hotspots: [
          {
            label: 'Keep 2–3 top leaves',
            tone: 'good',
            detail:
              'Just enough leaf surface to photosynthesize energy for brand-new root growth.',
          },
          {
            label: 'No leaves underwater',
            tone: 'warn',
            detail:
              'Wet submerged foliage turns slimy fast and clogs the vascular cut end.',
          },
        ],
      },
      {
        id: 'glass-setup',
        title: 'Root in fresh water or perlite',
        short: 'Stand the bare node in a clear glass of clean room-temperature water.',
        detail:
          'A clear jar lets you watch tiny white root nubs emerge day by day. Swap water every 3–5 days to keep dissolved oxygen high and prevent slimy buildup.',
        seconds: 45,
        hotspots: [
          {
            label: 'Node submerged in water',
            tone: 'good',
            detail:
              'Keep the water level just covering the lowest bare node — refresh twice a week.',
          },
          {
            label: 'Bright indirect light',
            tone: 'neutral',
            detail:
              'Hot direct sun cooks cuttings inside glass jars; bright filtered light is ideal.',
          },
        ],
      },
      {
        id: 'wait-for-roots',
        title: 'Wait for 3–5 cm roots',
        short: 'Give cuttings 2–3 weeks until multiple white roots branch sideways.',
        detail:
          'Moving too early shocks the cutting; waiting too long makes water roots brittle and slow to adapt to potting soil. Aim for crisp roots about the length of a thumb.',
        seconds: 45,
        hotspots: [
          {
            label: '3–5 cm white roots',
            tone: 'good',
            detail:
              'Branching secondary roots adjust much more smoothly when transplanted into airy compost.',
          },
          {
            label: 'Change stale water',
            tone: 'neutral',
            detail:
              'Cloudy water signals low oxygen; rinse the glass gently when refilling.',
          },
        ],
      },
      {
        id: 'pot-up-softly',
        title: 'Transition into airy mix',
        short: 'Tuck rooted cutting into moist potting mix and keep lightly damp the first week.',
        detail:
          'Water-grown roots are accustomed to constant moisture. Gently settle loose mix around them without packing tight, and keep out of harsh midday sun until new top shoots unfold.',
        seconds: 50,
        hotspots: [
          {
            label: 'Airy moist compost',
            tone: 'good',
            detail:
              'Light perlite-rich mix prevents smothering tender new roots during transition.',
          },
          {
            label: 'Shade first 5 days',
            tone: 'neutral',
            detail:
              'Helps new roots settle in comfortably before taking full sun.',
          },
        ],
      },
    ],
    tips: [
      {
        type: 'why',
        title: 'Why nodes sprout roots',
        text: 'Nodes store concentrated growth cells (meristems) and natural auxins that can quickly switch from making leaves into forming crisp white roots.',
      },
      {
        type: 'mistake',
        title: 'Letting jars go cloudy',
        text: 'Stagnant water suffocates emerging roots. Top off and swap with fresh room-temp water every few days.',
      },
      {
        type: 'tip',
        title: 'Great starter plants',
        text: 'Basil, mint, rosemary, coleus, pothos, and willow root reliably in clear water in 10–21 days.',
      },
    ],
    materials: [
      { id: 'mother', name: 'Healthy Parent Plant' },
      { id: 'snips', name: 'Clean Sharp Snips' },
      { id: 'jar', name: 'Clear Glass Jar' },
      { id: 'water', name: 'Room-Temp Water' },
      { id: 'mix', name: 'Potting Mix', note: '(for potting up)' },
    ],
  },
  {
    id: 'grafting',
    title: 'Stem Grafting Basics',
    plant: 'Graft',
    level: 'Intermediate',
    summary:
      'Join a prized fruiting shoot (scion) onto a tough, disease-resistant base (rootstock). Align the thin green cambium layers tightly so they fuse into one plant.',
    tricky: 'Match the green cambium rings — not just the outer bark — and wrap snugly.',
    accentHex: '#8C5228',
    tintBg: '#F6EDE6',
    steps: [
      {
        id: 'match-stems',
        title: 'Match stem thicknesses',
        short: 'Select compatible rootstock and scion stems with nearly identical diameters.',
        detail:
          'Matching plants from the same botanical family (like tomato onto resistant tomato rootstock, or citrus onto citrus) ensures vascular sap tubes line up and fuse smoothly.',
        seconds: 50,
        hotspots: [
          {
            label: 'Equal stem thickness',
            tone: 'good',
            detail:
              'When diameters match cleanly, the living cambium ring meets all the way around both sides.',
          },
          {
            label: 'Compatible species',
            tone: 'neutral',
            detail:
              'Unrelated plant families reject grafts; always pair closely related crops or cultivars.',
          },
        ],
      },
      {
        id: 'clean-blade',
        title: 'Sanitize your grafting knife',
        short: 'Wipe the blade with rubbing alcohol and let it air-dry before every cut.',
        detail:
          'Cleanliness is everything when opening living stem tissue. Even minor dirt or sap transferred between plants can introduce infection that blocks union healing.',
        seconds: 40,
        hotspots: [
          {
            label: 'Razor-sharp clean blade',
            tone: 'good',
            detail:
              'A dull blade crushes delicate vascular cells; one swift stroke yields a flat, glass-smooth join.',
          },
          {
            label: 'Keep hands clear',
            tone: 'warn',
            detail:
              'Always slice away from your fingers on a clean wooden surface or cutting board.',
          },
        ],
      },
      {
        id: 'matching-cuts',
        title: 'Make matching diagonal cuts',
        short: 'Slice both stems at the same crisp 30–45° bevel so the faces sit completely flat.',
        detail:
          'A long diagonal bevel multiplies surface contact compared with a straight horizontal cut, giving sap vessels far more area to reconnect into one continuous pipeline.',
        seconds: 60,
        hotspots: [
          {
            label: 'Flat matching 45° bevels',
            tone: 'good',
            detail:
              'Test the fit lightly — zero light should shine through the gap when held together.',
          },
          {
            label: 'Work quickly',
            tone: 'neutral',
            detail:
              'Freshly sliced cells dry within minutes; keep scion bases cool and shaded until joined.',
          },
        ],
      },
      {
        id: 'align-cambium',
        title: 'Align the green cambium ring',
        short: 'Press the two bevels flush so the thin green layer just under the bark touches.',
        detail:
          'That thin green ring (cambium) is the only living layer capable of generating callus and fusing the stems. If diameters differ slightly, line up one side perfectly rather than centering both.',
        seconds: 65,
        tricky: true,
        hotspots: [
          {
            label: 'Cambium-to-cambium contact',
            tone: 'good',
            detail:
              'Align at least one outer green edge tightly so healing callus cells bridge directly across.',
          },
          {
            label: 'Never leave air gaps',
            tone: 'warn',
            detail:
              'Air pockets inside the union dry out cells and cause the graft to snap or fail.',
          },
        ],
      },
      {
        id: 'wrap-union',
        title: 'Wrap tightly & seal moisture',
        short: 'Bind the union firmly with grafting tape or a silicone clip to block air and water.',
        detail:
          'Firm steady pressure holds the cambium layers locked while callus tissue welds the join. Avoid over-crushing soft herbaceous stems; seal exposed cuts cleanly against drying.',
        seconds: 55,
        hotspots: [
          {
            label: 'Snug grafting tape wrap',
            tone: 'good',
            detail:
              'Overlapping wraps keep rain out and hold tension steady until the scar knits solid.',
          },
          {
            label: 'Pinch rootstock shoots',
            tone: 'neutral',
            detail:
              'Remove any sprouts popping up below the graft union so all energy goes to the scion.',
          },
        ],
      },
      {
        id: 'heal-in-shade',
        title: 'Heal in warm shade',
        short: 'Rest the newly grafted plant in warm humid shade for 7–10 days before hardening off.',
        detail:
          'Direct sun pulls water out of the top leaves faster than the healing joint can supply it. Once fresh new leaves push from the scion, gradually reintroduce daylight and loosen the wrap.',
        seconds: 55,
        hotspots: [
          {
            label: 'Humid healing shade',
            tone: 'good',
            detail:
              'Reduces wilting stress during the critical first week while sap vessels fuse.',
          },
          {
            label: 'Loosen wrap after knitting',
            tone: 'warn',
            detail:
              'Remove non-degrading tape once healed so it does not girdle the thickening stem.',
          },
        ],
      },
    ],
    tips: [
      {
        type: 'why',
        title: 'Why growers graft crops',
        text: 'Grafting pairs delicious heritage varieties with rootstocks bred for strong vigor, drought tolerance, and resistance to soil-borne wilt.',
      },
      {
        type: 'mistake',
        title: 'Centering mismatched stems',
        text: 'If one stem is wider than the other, centering puts neither cambium edge in contact. Always flush-align one side perfectly.',
      },
      {
        type: 'tip',
        title: 'Practice on spare twigs first',
        text: 'Before cutting a prized plant, make ten practice diagonal slices on prunings until every bevel looks flat and repeatable.',
      },
    ],
    materials: [
      { id: 'rootstock', name: 'Rootstock Plant', note: '(vigorous base)' },
      { id: 'scion', name: 'Scion Cutting', note: '(desired variety)' },
      { id: 'knife', name: 'Grafting Knife', note: '+ alcohol wipe' },
      { id: 'tape', name: 'Grafting Tape', note: 'or silicone clip' },
      { id: 'dome', name: 'Humidity Cover' },
    ],
  },
];

export const PLANTING_LESSONS: PlantingLesson[] = RAW_LESSONS.map((lesson) => {
  const totalSeconds = lesson.steps.reduce((sum, s) => sum + s.seconds, 0);
  return {
    ...lesson,
    totalSeconds,
    duration: formatDuration(totalSeconds),
  };
});

export const TOTAL_LESSON_STEPS = PLANTING_LESSONS.reduce(
  (sum, l) => sum + l.steps.length,
  0
);

export function getLessonById(id: LessonId): PlantingLesson {
  return PLANTING_LESSONS.find((l) => l.id === id) ?? PLANTING_LESSONS[0];
}

// Local persistence for completed steps & checked materials
const PROGRESS_KEY = 'verdescan_planting_lessons_progress_v1';

export interface LessonProgressState {
  completedSteps: Record<string, string[]>;
  checkedMaterials: Record<string, string[]>;
}

const EMPTY_PROGRESS: LessonProgressState = {
  completedSteps: {},
  checkedMaterials: {},
};

export function loadLessonProgress(): LessonProgressState {
  if (typeof window === 'undefined' || !window.localStorage) return EMPTY_PROGRESS;
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LessonProgressState>;
    return {
      completedSteps: parsed.completedSteps && typeof parsed.completedSteps === 'object' ? parsed.completedSteps : {},
      checkedMaterials:
        parsed.checkedMaterials && typeof parsed.checkedMaterials === 'object' ? parsed.checkedMaterials : {},
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function saveLessonProgress(state: LessonProgressState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function toggleLessonStep(
  lessonId: LessonId,
  stepId: string,
  forceComplete?: boolean
): LessonProgressState {
  const current = loadLessonProgress();
  const list = new Set(current.completedSteps[lessonId] ?? []);
  const shouldAdd = forceComplete !== undefined ? forceComplete : !list.has(stepId);
  if (shouldAdd) {
    list.add(stepId);
  } else {
    list.delete(stepId);
  }
  const next: LessonProgressState = {
    ...current,
    completedSteps: {
      ...current.completedSteps,
      [lessonId]: Array.from(list),
    },
  };
  saveLessonProgress(next);
  return next;
}

export function toggleLessonMaterial(lessonId: LessonId, materialId: string): LessonProgressState {
  const current = loadLessonProgress();
  const list = new Set(current.checkedMaterials[lessonId] ?? []);
  if (list.has(materialId)) {
    list.delete(materialId);
  } else {
    list.add(materialId);
  }
  const next: LessonProgressState = {
    ...current,
    checkedMaterials: {
      ...current.checkedMaterials,
      [lessonId]: Array.from(list),
    },
  };
  saveLessonProgress(next);
  return next;
}

export function countCompletedSteps(progress: LessonProgressState, lessonId?: LessonId): number {
  if (lessonId) {
    return (progress.completedSteps[lessonId] ?? []).length;
  }
  return PLANTING_LESSONS.reduce(
    (sum, l) => sum + (progress.completedSteps[l.id] ?? []).length,
    0
  );
}
