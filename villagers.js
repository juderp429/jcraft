// The people who live in the cities and villages. Each one picks something to do, walks there, does it for a while,
// then picks something else. Many of them have a pet that follows them around.

import { HAIRDOS } from "./hairdos.js";
import { WATER, LAVA, ROAD, BUSH, ARCADE, COUNTER, OVEN, SINK, BOOKSHELF, FRIDGE, BED, CHAIR, SOFA, SPIN_CHAIR, ROCKING_CHAIR, TV, COMPUTER, WASHER, PHONE, PIANO, GUITAR, CONSOLE, schoolThing, cozyThing, named, TOY_BLOCKS, TOY_CAR, BALL, TEDDY } from "./blocks.js";
import { SPECIES } from "./animals.js";
import { H } from "./world.js";
import { moveAxis } from "./physics.js";

const NAMES = "Mia Leo Zoe Max Ruby Finn Ivy Omar Luna Kai Nora Theo Aisha Sam Priya Hugo Yuki Ella Mateo Rosa Jin Clara Dev Freya Noah Amara Otis Lily Ravi Hana Felix Sofia Eli Maya Arlo Nina Tariq June Milo Dara".split(" ");
const PETS = { Dog: ["Labrador retriever", "Beagle", "Siberian husky", "Poodle", "Dalmatian"], Cat: ["Orange tabby", "Black cat", "Calico", "Tuxedo cat"], Rabbit: ["Lop rabbit", "White rabbit"], Chicken: ["Silkie"], Duck: ["Pekin duck"], Goat: ["Pygmy goat"], Pig: ["Potbelly pig"] };
const PET_NAMES = "Biscuit Pickles Waffles Mochi Pepper Noodle Cocoa Ziggy Peanut Sprout Bubbles Nugget Marbles Tofu Pumpkin Socks".split(" ");
const SHIRTS = [0xd8433b, 0x3f7fbf, 0xf0b429, 0x5fae4b, 0xa06be0, 0xe88028, 0x17a2b8, 0xe878a8, 0xf4f4f0, 0x4a5568], TROUSERS = [0x2b3a67, 0x4a3a2e, 0x3a3d44, 0x6a5a48, 0x24506a];
const SKINS = [0xf0c8a0, 0xe0a878, 0xc08050, 0x8a5a3a, 0x5c3a26], HAIRS = [0x2a1a12, 0x4a2c18, 0x8a5a2c, 0xd8b060, 0xa8482a, 0x9a9a9a, 0x18181c];

// Things to do at a block. `pose` is how it looks, `with` is what they hold, `often` how much they like doing it.
const AT_BLOCK = {
  [TV]: { name: "watch", doing: "watching TV", often: 5, seats: [SOFA, CHAIR, ROCKING_CHAIR], pose: "still", lines: ["Shh! This is the best part.", "I've seen this one six times. I still cry when the hamster gets a hug.", "Have a seat! It's movie night."] },
  [OVEN]: { name: "cook", doing: "cooking", often: 3, pose: "stir", with: "pan", lines: ["Soup's nearly ready!", "I'm making pancakes. Don't tell the guardian, they'll eat them all."] },
  [SINK]: { name: "wash", doing: "washing up", often: 1.5, pose: "scrub", lines: ["So many dishes..."] },
  [FRIDGE]: { name: "snack", doing: "looking for a snack", often: 1.5, pose: "reach", lines: ["Who finished the cheese puffs?"] },
  [BOOKSHELF]: { name: "read", doing: "reading", often: 2.5, seats: [CHAIR, SOFA, SPIN_CHAIR, ROCKING_CHAIR], pose: "read", with: "book", lines: ["It's a mystery. I think the penguin did it.", "Just one more chapter."] },
  [COMPUTER]: { name: "work", doing: "working at the computer", often: 2, seats: [SPIN_CHAIR, CHAIR], pose: "type", lines: ["I'm making a game about people who make games.", "Have you tried turning it off and on again?"] },
  [schoolThing("School desk")]: { name: "study", doing: "doing schoolwork", often: 5, seats: [schoolThing("School chair")], pose: "type", lines: ["Seven times eight is... don't tell me!", "I'm writing a story about a hamster astronaut.", "Can I borrow your pencil?", "Is it recess yet?"] },
  ...Object.fromEntries(["Classroom board", "Math board", "Spelling board"].map(name => [schoolThing(name), { name: "teach", doing: "teaching", often: 4, pose: "point", lines: ["Today's lesson: how to fold a paper airplane!", "Good morning, class! Who did their homework?", "Raise your hand if you know the answer."] }])),
  [schoolThing("Bookshelf cart")]: { name: "library", doing: "picking a book", often: 2, pose: "read", with: "book", lines: ["Shh! This is the library."] },
  [ARCADE]: { name: "arcade", doing: "playing an arcade game", often: 3, pose: "type", lines: ["Nearly beat my best score!", "Your turn next, I promise."] },
  [CONSOLE]: { name: "console", doing: "playing a video game", often: 3, pose: "type", lines: ["Can't talk, boss fight!"] },
  [COUNTER]: { name: "shop", doing: "shopping", often: 2, pose: "reach", with: "bag", lines: ["Do you know if they have popcorn?", "I only came in for one thing. I have eleven."] },
  [WASHER]: { name: "laundry", doing: "doing the laundry", often: 1, pose: "scrub", lines: ["Where does the other sock always go?"] },
  [PHONE]: { name: "call", doing: "talking on the phone", often: 1.5, pose: "call", with: "phone", lines: ["Sorry, I'm on the phone with my grandma!"] },
  [BUSH]: { name: "garden", doing: "watering the garden", often: 4, pose: "pour", with: "can", lines: ["The berries are coming along nicely.", "Plants like it when you sing to them."] },
  [PIANO]: { name: "piano", doing: "playing the piano", often: 3, pose: "type", lines: ["I only know one song, but I know it really well."] },
  [GUITAR]: { name: "guitar", doing: "playing guitar", often: 3, pose: "stir", lines: ["We're starting a band!"] },
  [BED]: { name: "sleep", doing: "taking a nap", often: 0.6, pose: "sleep", lines: ["Zzz... five more minutes...", "Zzz... no, Mr. Whiskers... that's my sandwich..."] },
  ...Object.fromEntries([TOY_BLOCKS, TOY_CAR, BALL, TEDDY].map(b => [b, { name: "toys", doing: "playing with toys", often: 1.5, pose: "type", floor: true, lines: ["Vroom! Beep beep!"] }])),
};
const BARBER_CHAIR = cozyThing("Barber chair"), BACKS = [[0, 1], [0, -1], [1, 0], [-1, 0]]; // which side the back is on, for each way it can be turned
const HAIRCUT = AT_BLOCK[BARBER_CHAIR] = { name: "haircut", doing: "getting a new hairdo", often: 6, pose: "still", lines: ["Not too short!", "I asked for a surprise. I'm a little nervous.", "I come here for the free magazines."] };
const CUTTING = { name: "barber", doing: "cutting hair", pose: "snip", with: "scissors", lines: ["Snip snip! Hold still, please.", "This one is going to look amazing.", "Oops. I mean... perfect! That's how I wanted it."] };
const TIDYING = { name: "barber", doing: "sweeping up the hair", pose: "sweep", with: "broom", lines: ["Take a seat! I'll make you look fabulous.", "So much hair on this floor. I could knit a llama."] };
// Buying clothes: they leave in something new.
const TRYING_ON = { name: "clothes", doing: "trying on clothes", often: 4, pose: "reach", with: "hanger", lines: ["Does this make me look like a penguin? Good.", "I need something with BIG pockets.", "Pink or blue? Pink or blue? Both!", "It fits! It fits!"] };
for (const name of ["Clothes rack", "Dress rack", "Hat rack", "Shoe shelf", "Folded shirts"]) AT_BLOCK[named(name)] = TRYING_ON;
const TILL = named("Clothes counter");
const SELLING = { name: "seller", doing: "running the clothing shop", pose: "chat", lines: ["Welcome! The changing room picks an outfit for you.", "Everything is free today. It's free every day!", "Hats are at the back. So are the bunny ears."] };
const SHOP_HATS = ["top hat", "cowboy hat", "beanie", "party hat", "sun hat", "cap", "bunny ears"];
// What the players on each sports field do
const GAMES = {
  soccer: ["soccer", "kick", undefined, "Pass it! Pass it!", "I'm the best goalkeeper in town. I'm also the only one."], football: ["football", "throw", undefined, "Go long! Longer! Too long!", "Touchdown! I think. What's a touchdown?"],
  hockey: ["ice hockey", "swing", "stick", "Slippery! Slippery!", "The puck went that way. Or that way."], baseball: ["baseball", "swing", "bat", "Batter up!", "I'm going to hit it all the way to the ocean."],
  basketball: ["basketball", "shoot", undefined, "Nothing but net!", "I can almost touch the hoop. Almost."], tennis: ["tennis", "swing", "racket", "Fifteen - love! Tennis is very friendly.", "Out! It was out!"],
  skating: ["ice skating", "glide", undefined, "Wheeee! How do I stop?", "Watch this! ...Ouch. Don't watch that."], roller: ["roller skating", "glide", undefined, "Boogie, boogie!", "Eight wheels and no brakes!"],
  boxing: ["boxing", "box", undefined, "One, two! One, two! Three? What comes after two?", "Float like a butterfly, bump like a hamster!"], battle: ["sword fighting", "swing", "sword", "Have at you!", "It's only a foam sword. Boing!"],
  volleyball: ["beach volleyball", "shoot", undefined, "I've got it! I don't got it!", "There's sand in my everything."], golf: ["golf", "swing", "club", "Fore! ...Five! ...Six!", "Shh! I'm concentrating."],
};
const PLAYING = Object.fromEntries(Object.entries(GAMES).map(([sport, [name, pose, held, ...lines]]) => [sport, { name: "play", doing: /ing$/.test(name) ? name : `playing ${name}`, pose, with: held, lines }]));
const CHEERING = { name: "play", doing: "cheering", pose: "cheer", lines: ["Woohoo! Go team!", "We're winning! Who are we?"] };
const WATCHING = { name: "play", doing: "watching the game", pose: "still", with: "popcorn", lines: ["Shh! This is the good part!", "I only came for the popcorn.", "Who's winning? Which game is this?"] };
const HAIR_COLORS = [...HAIRS, 0xf070a8, 0x3a80e0, 0x48c060, 0x8a50d0, 0xe03838, 0x30c8c0, 0xf0d040], JACKETS = [0x2c2826, 0x4a78b0, 0xc83038, 0xf0b820, 0x3a8a4a, 0x7a48b8, 0xe878a8, 0x6a4a34];
const AT_MOVIES = { name: "movies", doing: "watching a movie", often: 6, pose: "still", with: "popcorn", lines: ["Did you see that?!", "Shh! No spoilers.", "Want some popcorn?"] };
const PET_CARE = [
  { doing: "feeding", pose: "kneel", with: "bowl", lines: ["$P eats more than I do!"] },
  { doing: "brushing", pose: "brush", with: "brush", lines: ["$P loves being brushed.", "Look how shiny $P is!"] },
  { doing: "playing ball with", pose: "throw", lines: ["Fetch, $P! ... $P? ... Fetch?"] },
  { doing: "petting", pose: "brush", lines: ["Who's a good friend? $P is!", "You can pet $P too, if you like."] },
  { doing: "teaching tricks to", pose: "point", lines: ["$P, sit! ... $P, stand still! Yes! Good $P!"] },
].map(a => ({ name: "pet", often: 7, ...a }));
const OUTSIDE = [
  { name: "sweep", doing: "sweeping the street", often: 1.5, pose: "sweep", with: "broom", lines: ["It was so clean until the hamster came through."] },
  { name: "dance", doing: "dancing", often: 1.5, pose: "dance", lines: ["Dance with me!", "I made this one up. It's called the Noodle."] },
  { name: "stretch", doing: "exercising", often: 1.5, pose: "stretch", lines: ["Ninety-eight... ninety-nine... I lost count."] },
  { name: "look", doing: "enjoying the view", often: 1, pose: "still", lines: ["Lovely day, isn't it?", "They say there are dinosaurs past the hills."] },
];
const CHAT = { name: "chat", doing: "chatting", often: 4, pose: "chat", lines: ["We were just talking about you! Nice things, I promise.", "Did you know there are secret entrances to the lava lakes?"] };
const WALKING = ["Hi! I can't stop, I'm on my way somewhere.", "Hello, neighbor!", "Nice weather for a walk."];

// What the people of the underwater cities do, out in the water. `floor` things are done on the sea floor.
const CHAT_SEA = { name: "chat", doing: "chatting", often: 4, pose: "chat", lines: ["Blub blub blub. Oh sorry, I mean hello!", "Did you hear? The octopus got eight new shoes."] };
const IN_SEA = [
  { name: "treasure", doing: "digging for treasure", often: 3, floor: true, pose: "dig", with: "spade", lines: ["X marks the spot! Well... one of the spots.", "I found a boot. Another boot. We're nearly a pair!"] },
  { name: "shells", doing: "collecting shells", often: 3, floor: true, pose: "pour", with: "shell", lines: ["Listen! If you hold it to your ear, you can hear... traffic.", "This one's a beauty."] },
  { name: "weeds", doing: "looking after the sea garden", often: 2, floor: true, pose: "pour", lines: ["I never have to water my garden!"] },
  { name: "photo", doing: "taking photos of fish", often: 2, pose: "point", with: "camera", lines: ["Say cheese! ...Fish never say cheese.", "I'm trying to get a photo of a barreleye."] },
  { name: "sing", doing: "singing", often: 2, pose: "sing", lines: ["La la la... blub blub blub!", "The whales taught me this one."] },
  { name: "twirl", doing: "twirling", often: 1.5, pose: "twirl", lines: ["Wheee! I'm a whirlpool!"] },
  { name: "wave", doing: "waving at everyone", often: 1.5, pose: "wave", lines: ["Hello up there! Hello down here!", "Welcome to our city under the sea!"] },
  { name: "sleep", doing: "napping on the current", often: 0.5, pose: "float", lines: ["Zzz... blub... zzz..."] },
];
const SEA_PETS = { "Reef fish": ["Clownfish", "Blue tang", "Yellow tang"], "Sea turtle": ["Green sea turtle", "Hawksbill turtle"], Octopus: ["Common octopus"], Dolphin: ["Bottlenose dolphin"] };
const SWIMMING = ["Blub! I'm off to see a friend.", "Lovely current today.", "Mind the jellyfish!"];
const TAILS = [[0x1fa8a0, 0x7fe0c8], [0x7a4ad0, 0xc8a0f8], [0xe0508a, 0xf8b0c8], [0x2f78d8, 0x90d0f8], [0xe8862a, 0xf8d070], [0x3fa850, 0xb0e870]];
const SEA_HAIR = [0xe0452a, 0x2fb8a8, 0x9a5ae0, 0xf070a8, 0x2a1a12, 0xf0d060, 0x3a70d8];

const CAMP = 13; // how far people from spawn eggs go
const SPEED = 1.7, NEARBY = 58, STEPS = 5000; // STEPS: how many places to look at when working out a way
const pick = list => list[Math.floor(Math.random() * list.length)];
const seatHeight = { [SOFA]: -0.27, [CHAIR]: -0.14, [SPIN_CHAIR]: -0.14, [ROCKING_CHAIR]: -0.14, [schoolThing("School chair")]: -0.08 }; // where someone's feet would be

export class Villagers {
  constructor(world) {
    this.world = world;
    this.towns = [];
    this.list = [];
    for (const court of world.courts) this.addCourt(court);
    this.bringBack(world.camps);
  }
  // The players on a field that the player built. They live there, so it counts as a tiny town.
  addCourt(court) { this.towns.push({ town: { x: court.x + (court.wide >> 1), z: court.z + (court.deep >> 1), half: 18, level: court.y, court }, people: null }); }
  dropCourt(court) { this.towns = this.towns.filter(home => home.town.court !== court); }
  arrive(towns) { this.towns.push(...towns.map(town => ({ town, people: null }))); }
  leave(towns) { this.towns = this.towns.filter(home => !towns.includes(home.town)); }

  // Can someone stand with their feet in this cell?
  // Swimmers need two cells of water instead.
  free(x, y, z, swims) {
    const { world } = this, wet = b => b === WATER || b === LAVA;
    if (swims) return world.get(x, y, z) === WATER && world.get(x, y + 1, z) === WATER;
    return world.solid(x, y - 1, z) && !world.solid(x, y, z) && !world.solid(x, y + 1, z) && !wet(world.get(x, y, z)) && !wet(world.get(x, y + 1, z));
  }

  // Finds everything there is to do in a town: { act, stand, seat, look }.
  // stand is the cell to walk to, seat is where they end up if that's different, and look is what they face.
  explore({ x, z, half, level }) {
    const { world } = this, spots = [], sides = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const beside = (a, y, b) => sides.map(([i, k]) => [a + i, y, b + k]).filter(c => this.free(...c));
    for (let y = level + 1; y < level + 27; y++) for (let b = z - half; b <= z + half; b++) for (let a = x - half; a <= x + half; a++) {
      const act = AT_BLOCK[world.get(a, y, b)];
      if (!act) continue;
      const here = [a, y, b], floors = [y, y - 1]; // things on tables are one block up
      if (act.name === "sleep") for (const stand of beside(a, y, b)) spots.push({ act, block: here, stand, seat: [a + 0.5, y, b + 0.5], look: null });
      else if (act === HAIRCUT) {
        const [i, k] = BACKS[world.turned.get(world.index(a, y, b)) ?? 0];
        for (const stand of beside(a, y, b)) if (stand[0] !== a + i || stand[2] !== b + k) spots.push({ act, block: here, stand, seat: [a + 0.5, y - 0.1, b + 0.5], look: [a - i, y, b - k], behind: [a + i, y, b + k] });
      } else {
        if (act.seats) for (const f of floors) for (const [i, k] of sides) for (const far of [1, 2, 3]) {
          const seat = [a + i * far, f, b + k * far], kind = world.get(...seat);
          if (!act.seats.includes(kind) || far > 1 && act.name !== "watch") continue;
          for (const stand of beside(...seat)) spots.push({ act, block: here, stand, seat: [seat[0] + 0.5, f + seatHeight[kind], seat[2] + 0.5], look: here });
        }
        for (const f of floors) for (const stand of beside(a, f, b)) spots.push({ act, block: here, stand, look: here });
      }
    }
    for (const s of world.screens) if (Math.abs(s.x - x) <= half && Math.abs(s.z - z) <= half) for (const a of [-2, -1, 0, 1]) {
      const stand = [s.x + a, s.y - 3, s.z - 4]; // the front row of seats
      if (this.free(...stand)) spots.push({ act: AT_MOVIES, block: null, stand, seat: [stand[0] + 0.5, stand[1] - 0.61, stand[2] + 0.5], look: [stand[0], stand[1], s.z] });
    }
    return spots;
  }

  // Somebody new who lives in this town. owner: they have a pet
  someone(home, owner) {
    const { town } = home;
    const kind = pick(Object.keys(PETS)), breed = pick(PETS[kind]);
    return {
      name: pick(NAMES.filter(n => !home.people.some(p => p.name === n))), home, pos: [0, 0, 0], yaw: Math.random() * 6, walked: 0, path: [], act: null, left: 0, clock: Math.random() * 9, half: 0.3, tall: 1.8,
      looks: { shirt: pick(SHIRTS), trousers: pick(TROUSERS), skin: pick(SKINS), hair: pick(HAIRS), long: Math.random() < 0.5, hat: Math.random() < 0.2 ? pick(SHIRTS) : null, jacket: Math.random() < (town.biome === "snow" ? 0.85 : 0.25) ? pick(JACKETS) : undefined, style: Math.random() < 0.3 ? pick(HAIRDOS) : undefined },
      pet: owner ? { name: pick(PET_NAMES.filter(n => !home.people.some(p => p.pet?.name === n))), type: SPECIES.find(s => s.name === kind).types.find(t => t.name === breed), pos: [0, 0, 0], yaw: 0, walked: 0, moving: false, spot: null } : null,
    };
  }
  // And somebody new under the sea: merfolk, and every third one a diver
  seaSomeone(home, i) {
    const [tail, fin] = pick(TAILS), mer = i % 3 !== 2, kind = i % 2 ? pick(Object.keys(SEA_PETS)) : null, breed = kind && pick(SEA_PETS[kind]);
    return {
      name: pick(NAMES.filter(n => !home.people.some(p => p.name === n))), home, swims: true, pos: [0, 0, 0], yaw: Math.random() * 6, walked: 0, path: [], act: null, left: 0, clock: Math.random() * 9, half: 0.3, tall: 1.8,
      looks: { tail: mer ? tail : null, fin, crown: i === 0, shirt: pick(SHIRTS), skin: pick(SKINS), hair: pick(mer ? SEA_HAIR : HAIRS), long: Math.random() < 0.6 },
      pet: kind ? { name: pick(PET_NAMES.filter(n => !home.people.some(p => p.pet?.name === n)).concat("Bubbles")), type: SPECIES.find(s => s.name === kind).types.find(t => t.name === breed), pos: [0, 0, 0], yaw: 0, walked: 0, moving: false, spot: null } : null,
    };
  }

  // ---------- People from spawn eggs ----------
  // They live in a camp: a small town around the place where their egg hatched. Camps are saved with the world.
  camp(x, y, z) {
    let home = this.towns.find(h => h.town.camp && Math.hypot(h.town.x - x, h.town.z - z) < 10 && Math.abs(h.town.level - y + 2) < 6);
    if (!home) this.towns.push(home = { town: { x, z, half: CAMP, level: y - 2, biome: "grass", camp: true }, people: [], spots: [], streets: [], waters: [], age: 0 });
    return home;
  }
  // Looks around a camp: what there is to do, and where to walk or swim. Done again now and then, in case you build something.
  survey(home) {
    const { x, z, half, level } = home.town;
    home.age = 15;
    home.spots = this.explore(home.town);
    home.streets = [];
    home.waters = [];
    const swimmers = home.people.some(v => v.swims);
    for (let b = z - half; b <= z + half; b++) for (let a = x - half; a <= x + half; a++) {
      for (let y = level; y < level + 7; y++) if (this.free(a, y, b)) { home.streets.push([a, y, b]); break; }
      if (swimmers) for (let y = Math.max(1, level - 8); y < Math.min(H, level + 14); y++) if (this.free(a, y, b, true)) home.waters.push([a, y, b]);
    }
  }
  // kind: villager, owner (with a pet), kid or mer. Returns the new person, or null if there's no room for them.
  hatch(kind, [x, y, z]) {
    if (this.towns.reduce((n, h) => n + (h.town.camp ? h.people.length : 0), 0) >= 60) return null;
    const mer = kind === "mer";
    if (mer) { // the closest water
      let best = null, least = 9;
      for (let a = -8; a <= 8; a++) for (let b = -8; b <= 8; b++) for (let c = -7; c <= 4; c++) { const far = Math.hypot(a, b, c); if (far < least && this.free(x + a, y + c, z + b, true)) { best = [x + a, y + c, z + b]; least = far; } }
      if (!best) return null;
      [x, y, z] = best;
    } else if (!this.free(x, y, z)) return null;
    const home = this.camp(x, y, z), v = mer ? this.seaSomeone(home, Math.random() < 0.7 ? 1 : 2) : this.someone(home, kind === "owner");
    if (kind === "kid") Object.assign(v, { kid: true, tall: 1.25, looks: { ...v.looks, hat: null, jacket: undefined } });
    if (mer) v.looks.crown = Math.random() < 0.2;
    home.people.push(v);
    this.survey(home);
    this.stand(v, [x, y, z]);
    return v;
  }
  // Puts someone down in a cell, doing something right there.
  stand(v, cell) {
    v.goal = { act: v.swims ? IN_SEA.at(-2) : { ...OUTSIDE[1], doing: "saying hello", pose: "wave", lines: ["Hi! I just moved in!", "Hello, new neighbor!", "What a lovely place to live!"] }, block: null, stand: cell, look: null };
    v.path = [];
    v.pos = [cell[0] + 0.5, cell[1], cell[2] + 0.5];
    if (v.pet) v.pet.pos = [...v.pos];
    this.begin(v);
    v.left = 5;
  }
  camps() {
    return this.towns.filter(h => h.town.camp && h.people.length).map(({ town, people }) => ({ x: town.x, y: town.level + 2, z: town.z, people: people.map(v => ({ at: v.pos.map(Math.floor), name: v.name, looks: v.looks, kid: v.kid, swims: v.swims, pet: v.pet && { name: v.pet.name, type: v.pet.type.name } })) }));
  }
  bringBack(camps) {
    for (const { x, y, z, people } of camps) {
      const home = this.camp(x, y, z);
      for (const { at, name, looks, kid, swims, pet } of people) {
        const v = { ...(swims ? this.seaSomeone(home, 1) : this.someone(home, false)), name, looks, kid, pet: null }, type = pet && SPECIES.flatMap(s => s.types).find(t => t.name === pet.type);
        if (kid) v.tall = 1.25;
        if (type) v.pet = { name: pet.name, type, pos: [0, 0, 0], yaw: 0, walked: 0, moving: false, spot: null };
        home.people.push(v);
        this.stand(v, at);
        v.left = Math.random() * 6;
      }
    }
  }

  settle(home) {
    if (home.town.court) {
      Object.assign(home, { spots: [], streets: [], people: [] });
      return this.fillField(home, home.town.court);
    }
    this.settleLand(home);
    if (home.town.biome === "ocean") this.settleSea(home);
  }
  settleLand(home) {
    const { town } = home, count = town.city ? 16 : 8;
    home.spots = this.explore(town);
    home.streets = []; // open places outside
    for (let b = town.z - town.half; b <= town.z + town.half; b++) for (let a = town.x - town.half; a <= town.x + town.half; a++)
      if (this.free(a, town.level + 1, b) && this.world.surface(a, b) === town.level + 1 && this.world.get(a, town.level, b) !== ROAD) home.streets.push([a, town.level + 1, b]);
    home.people = [];
    for (let i = 0; i < count; i++) {
      const v = this.someone(home, i % 5 !== 4);
      // The first few are always busy with these, so there's plenty to see when you arrive.
      const first = ["watch", "pet", "movies", "garden", "pet", "cook", "arcade", "watch"][i];
      if (this.appear(v, first)) home.people.push(v);
    }
    this.openBarber(home);
    this.openShop(home);
    this.openField(home);
  }

  // Somebody new, who stays in one place or on one field.
  worker(home, cell, looks, more) {
    return { name: pick(NAMES.filter(n => !home.people.some(p => p.name === n))) ?? pick(NAMES), home, pos: [cell[0] + 0.5, cell[1], cell[2] + 0.5], yaw: Math.random() * 6, walked: 0, path: [], left: 0, clock: Math.random() * 9, half: 0.3, tall: 1.8, pet: null,
      looks: { shirt: pick(SHIRTS), trousers: pick(TROUSERS), skin: pick(SKINS), hair: pick(HAIRS), long: Math.random() < 0.5, hat: null, ...looks }, ...more };
  }
  // An assistant behind the counter of the clothing shop
  openShop(home) {
    const { x, z, half } = home.town;
    for (const { till } of this.world.schools) {
      if (!till || Math.abs(till[0] - x) > half || Math.abs(till[2] - z) > half) continue;
      const stand = [till[0] + 1, till[1], till[2]];
      if (this.world.get(...till) !== TILL || !this.free(...stand)) continue;
      home.people.push(this.worker(home, stand, { shirt: 0xd6408a, trim: 0xf8f6f0, trousers: 0x24262c, glasses: Math.random() < 0.4 ? 0x24262c : undefined }, { act: SELLING, line: pick(SELLING.lines), yaw: Math.PI / 2, sells: till, goal: { act: SELLING, block: null, stand, look: till } }));
    }
  }
  // Two teams on the sports field
  openField(home) {
    const { x, z } = home.town;
    for (const s of this.world.schools) if (s.field && s.town[0] === x && s.town[1] === z) this.fillField(home, s);
  }
  fillField(home, { field: name, pitch, y, x, z, wide: across, deep }) {
    const field = name.replace("Arena", ""), big = field !== name;
    {
      const cells = [], [px, pz, wide, long] = pitch;
      const up = field === "boxing" ? 2 : 1, rim = up * 2 - 1;
      for (let a = rim; a < wide - rim; a++) for (let b = rim; b < long - rim; b++) if (this.free(px + a, y + up, pz + b) && !this.world.get(px + a, y + up, pz + b)) cells.push([px + a, y + up, pz + b]);
      if (cells.length < 20) return;
      const count = field === "boxing" ? 2 : field === "golf" || field === "tennis" ? 4 : 6, colors = [0xd03038, 0x3a70d0];
      for (let i = 0; i < count; i++) {
        const v = this.worker(home, pick(cells), { shirt: colors[i % 2], trim: 0xf8f6f0, trousers: 0xf4f2ea, shoes: 0xf8f6f0, topper: field === "baseball" ? "cap" : field === "golf" && i % 2 ? "sun hat" : undefined }, { plays: { act: PLAYING[field], cells, half: i % 2, middle: pz + long / 2 } });
        home.people.push(v);
        this.play(v, false);
      }
      // The crowd, up on the seats
      const seats = [];
      for (let a = x; a < x + across; a++) for (let b = z; b < z + deep; b++) if (a < px - 1 || b < pz - 1 || a > px + wide || b > pz + long) for (const h of [2, 3, 4, 5]) if (this.world.get(a, y + h - 1, b) && this.free(a, y + h, b)) seats.push([a, y + h, b]);
      for (let i = 0; i < (big ? 12 : 3) && seats.length > 12; i++) {
        const v = this.worker(home, pick(seats), { trim: Math.random() < 0.5 ? 0xf8f6f0 : undefined, topper: Math.random() < 0.3 ? pick(SHOP_HATS) : undefined }, { plays: { act: Math.random() < 0.6 ? CHEERING : WATCHING, cells: seats, half: i % 2, middle: pz + long / 2, look: [px + (wide >> 1), pz + (long >> 1)], slow: true } });
        home.people.push(v);
        this.play(v, false);
      }
    }
  }
  // On to another place on the field, mostly on their team's side of it
  play(v, walk = true) {
    const { act, cells, half, middle } = v.plays, all = v.plays.keys ??= new Set(cells.map(c => c.join())), at = [Math.floor(v.pos[0]), Math.floor(v.pos[1] + 0.3), Math.floor(v.pos[2])];
    const land = walk && this.free(...at) ? this.reach(at, c => all.has(c.join())) : null;
    const open = (land ? land.cells : cells).filter(c => this.free(...c) && !this.taken(v.home, c, v)), own = open.filter(c => (c[2] > middle) === !!half);
    const stand = pick(own.length && Math.random() < 0.8 ? own : open);
    if (!stand) { // there's no field any more
      if (v.home.town.court) { v.home.people = v.home.people.filter(p => p !== v); return; }
      v.plays = null;
      return this.appear(v);
    }
    v.goal = { act: Math.random() < 0.15 ? CHEERING : act, block: null, stand, look: v.plays.look ? [v.plays.look[0], stand[1], v.plays.look[1]] : [cells[cells.length >> 1][0], stand[1], half ? middle - 40 : middle + 40] };
    if (land) { v.path = land.to(stand).slice(1); v.act = null; } else { v.path = []; v.pos = [stand[0] + 0.5, stand[1], stand[2] + 0.5]; }
    if (!v.path.length) this.begin(v);
  }

  // A barber for each barber chair, and somebody in it to begin with.
  openBarber(home) {
    const chairs = new Map(home.spots.filter(s => s.act === HAIRCUT).map(s => [s.block.join(), s]));
    for (const { block, behind } of [...chairs.values()].slice(0, 4)) {
      if (!this.free(...behind)) continue;
      const looks = { shirt: 0x24262c, trousers: 0x24262c, skin: pick(SKINS), hair: pick(HAIRS), long: false, hat: null, style: pick(HAIRDOS.filter(s => s !== "afro" && s !== "beehive")), apron: true, moustache: Math.random() < 0.6 };
      home.people.push({ name: pick(NAMES.filter(n => !home.people.some(p => p.name === n))), home, pos: [behind[0] + 0.5, behind[1], behind[2] + 0.5], yaw: Math.atan2(behind[0] - block[0], behind[2] - block[2]), walked: 0, path: [], left: 0, clock: Math.random() * 9, half: 0.3, tall: 1.8, looks, pet: null,
        act: TIDYING, line: pick(TIDYING.lines), goal: { act: TIDYING, block: null, stand: behind, look: block }, job: block });
      const next = home.people.find(p => !p.job && p.act?.name !== "haircut");
      if (next) this.appear(next, "haircut");
    }
  }
  // Barbers stay behind their chair: cutting when someone's in it, and sweeping when not.
  barber(v) {
    if (this.world.get(...v.job) !== BARBER_CHAIR || !this.free(...v.goal.stand)) { v.job = null; v.left = 0; return; } // the shop has been taken apart
    const sits = v.home.people.find(p => p.act === HAIRCUT && p.goal.block?.every((n, i) => n === v.job[i])), act = sits ? CUTTING : TIDYING;
    v.customer = sits ?? null;
    if (v.act === act) return;
    v.act = act;
    v.line = pick(act.lines);
  }
  // A new hairdo, always a different one. Returns its name.
  restyle(v, same = false) {
    const style = pick(HAIRDOS.filter(s => s !== v.looks.style));
    const looks = { hat: null, topper: undefined, style, hair: pick(HAIR_COLORS.filter(c => c !== v.looks.hair)) };
    if (same) Object.assign(v.looks, looks); else v.looks = { ...v.looks, ...looks }; // a new object, so that game.js draws them again
    return style;
  }

  redress(v) {
    const dress = Math.random() < 0.3, color = () => pick(SHIRTS.filter(c => c !== v.looks.shirt));
    v.looks = { ...v.looks, shirt: color(), trim: Math.random() < 0.4 ? color() : undefined, trousers: pick(TROUSERS), shoes: pick([...SHIRTS, 0x2a2420]), dress: dress ? color() : undefined, dressTrim: dress ? color() : undefined,
      hat: null, topper: Math.random() < 0.5 ? pick(SHOP_HATS) : undefined, glasses: Math.random() < 0.2 ? 0x24262c : undefined, jacket: undefined };
  }

  settleSea(home) {
    const { x, z, half, level } = home.town;
    home.waters = [];
    for (let y = level + 1; y < H; y++) for (let b = z - half; b <= z + half; b++) for (let a = x - half; a <= x + half; a++) if (this.free(a, y, b, true)) home.waters.push([a, y, b]);
    if (!home.waters.length) return;
    for (let i = 0; i < 14; i++) {
      const v = this.seaSomeone(home, i);
      if (this.appear(v)) home.people.push(v);
    }
  }
  // Something for a swimmer to do, in one of these cells of water.
  inSea(v, cells, not) {
    const free = cells.filter(c => !this.taken(v.home, c, v)), floors = free.filter(([x, y, z]) => this.world.solid(x, y - 1, z));
    const acts = IN_SEA.filter(a => a.name !== not && (!a.floor || floors.length));
    if (!free.length) return null;
    if (v.pet && not !== "pet" && Math.random() < 0.45) return { act: pick(PET_CARE), block: null, stand: pick(free), look: null };
    let roll = acts.reduce((n, a) => n + a.often, 0) * Math.random();
    const act = acts.find(a => (roll -= a.often) <= 0) ?? acts[0];
    return { act, block: null, stand: pick(act.floor ? floors : free), look: null };
  }

  taken(home, stand, not) { return home.people.some(p => p !== not && p.goal && p.goal.stand.every((n, i) => n === stand[i]) || p !== not && p.goal?.seat && stand.every((n, i) => Math.floor(p.goal.seat[i] + 0.5 * (i === 1)) === n)); }
  // Two people may not share a seat or a machine, but anyone can watch the TV.
  usable(v, spot) {
    const same = (a, b) => a && b && a.every((n, i) => n === b[i]), share = ["watch", "movies"].includes(spot.act.name);
    if (this.taken(v.home, spot.stand, v) || spot.block && AT_BLOCK[this.world.get(...spot.block)] !== spot.act || !this.free(...spot.stand)) return false;
    return !v.home.people.some(p => p !== v && p.goal && (same(p.goal.seat, spot.seat) || !share && same(p.goal.block, spot.block)));
  }

  // Puts someone straight at something to do, for when they first appear or have nowhere to stand.
  appear(v, wish) {
    const { home } = v;
    if (v.swims) {
      const goal = home.waters.length ? this.inSea(v, home.waters.filter(c => this.free(...c, true))) : null;
      if (!goal) return false;
      v.goal = goal;
      v.path = [];
      v.pos = [goal.stand[0] + 0.5, goal.stand[1], goal.stand[2] + 0.5];
      if (v.pet) v.pet.pos = [...v.pos];
      this.begin(v);
      return true;
    }
    let choices = home.spots.filter(s => (wish ? s.act.name === wish : true) && this.usable(v, s));
    if (choices.some(s => s.seat)) choices = choices.filter(s => s.seat);
    const goal = choices.length && wish !== "pet" ? pick(choices) : home.streets.length ? this.outside(v, pick(home.streets), wish) : null;
    if (!goal) return wish ? this.appear(v, null) : false;
    v.goal = goal;
    v.path = [];
    v.pos = goal.stand.map((n, i) => i === 1 ? n : n + 0.5);
    if (v.pet) v.pet.pos = [...v.pos];
    this.begin(v);
    return true;
  }

  outside(v, stand, wish) {
    let act = pick(OUTSIDE);
    if (v.pet && (wish === "pet" || Math.random() < 0.65)) act = pick(PET_CARE);
    return { act, block: null, stand, look: null };
  }

  // Works out every place that can be walked to, and the way there.
  reach(start, inside = null) {
    const key = c => c.join(), from = new Map([[key(start), null]]), queue = [start];
    for (let i = 0; i < queue.length && i < STEPS; i++) {
      const [x, y, z] = queue[i];
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const up of [0, 1, -1]) {
        const next = [x + a, y + up, z + b];
        if (from.has(key(next)) || inside && !inside(next) || !this.free(...next)) continue;
        if (up === 1 && this.world.solid(x, y + 2, z) || up === -1 && this.world.solid(x + a, y + 1, z + b)) continue; // mind your head
        from.set(key(next), queue[i]);
        queue.push(next);
        break;
      }
    }
    return { cells: queue, has: c => from.has(key(c)), to: c => { const path = []; for (let at = c; at; at = from.get(key(at))) path.unshift(at); return path; } };
  }

  // The same through water, where up and down are ways to go too. It never leaves the town.
  reachSea(start, { x, z, half }) {
    const key = c => c.join(), from = new Map([[key(start), null]]), queue = [start];
    for (let i = 0; i < queue.length && queue.length < STEPS; i++) {
      const [a, b, c] = queue[i], ways = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]].sort(() => Math.random() - 0.5);
      for (const [i2, j, k] of ways) {
        const next = [a + i2, b + j, c + k];
        if (Math.abs(next[0] - x) > half || Math.abs(next[2] - z) > half || from.has(key(next)) || !this.free(...next, true)) continue;
        from.set(key(next), queue[i]);
        queue.push(next);
      }
    }
    return { cells: queue, to: c => { const path = []; for (let at = c; at; at = from.get(key(at))) path.unshift(at); return path; } };
  }
  chooseSea(v, at) {
    const land = this.reachSea(at, v.home.town), was = v.act?.name;
    let goal = this.inSea(v, land.cells, was);
    if (!goal) return this.appear(v);
    if (was !== "chat" && Math.random() < 0.2) for (const other of v.home.people) {
      if (other === v || !other.swims || other.path.length || !IN_SEA.includes(other.act)) continue;
      const [x, y, z] = other.goal.stand, near = land.cells.filter(c => c[1] === y && Math.abs(c[0] - x) + Math.abs(c[2] - z) === 1);
      if (near.length) { goal = { act: CHAT_SEA, block: null, stand: pick(near), look: other.goal.stand, friend: other }; break; }
    }
    v.goal = goal;
    v.path = land.to(goal.stand).slice(1);
    v.act = null;
    if (!v.path.length) this.begin(v);
  }

  choose(v, night) {
    if (v.plays) return this.play(v);
    const { home } = v, at = [Math.floor(v.pos[0]), Math.floor(v.pos[1] + 0.3), Math.floor(v.pos[2])];
    if (v.swims) return this.free(...at, true) ? this.chooseSea(v, at) : this.appear(v);
    if (!this.free(...at)) return this.appear(v);
    const land = this.reach(at), was = v.act?.name, options = new Map(); // the name of the thing to do -> places for it
    for (const s of home.spots) if (s.act.name !== was && land.has(s.stand) && this.usable(v, s)) options.set(s.act.name, [...(options.get(s.act.name) ?? []), s]);
    const streets = home.streets.filter(c => Math.abs(c[0] - at[0]) + Math.abs(c[2] - at[2]) < 28 && land.has(c) && !this.taken(home, c, v));
    if (streets.length && !night) {
      if (v.pet && was !== "pet") options.set("pet", [0, 1].map(() => ({ act: pick(PET_CARE), block: null, stand: pick(streets), look: null })));
      for (const act of OUTSIDE) if (act.name !== was) options.set(act.name, [{ act, block: null, stand: pick(streets), look: null }]);
      if (was !== "chat") for (const other of home.people) {
        if (other === v || other.path.length || !OUTSIDE.includes(other.act)) continue;
        const [x, y, z] = other.goal.stand, near = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y, z + b]).filter(c => land.has(c));
        if (near.length) options.set("chat", [{ act: CHAT, block: null, stand: pick(near), look: other.goal.stand, friend: other }]);
      }
    }
    if (!options.size) { // shut in: do something right here
      v.goal = { ...this.outside(v, at), look: null };
      return this.begin(v);
    }
    const weight = ([name, [s]]) => s.act.often * (night && name === "sleep" ? 40 : 1);
    let roll = [...options].reduce((n, o) => n + weight(o), 0) * Math.random();
    const places = [...options].find(o => (roll -= weight(o)) <= 0)?.[1] ?? [...options.values()][0];
    const seated = places.filter(s => s.seat);
    v.goal = pick(seated.length ? seated : places);
    v.path = land.to(v.goal.stand).slice(1);
    v.act = null;
    if (!v.path.length) this.begin(v);
  }

  // They've arrived.
  begin(v) {
    const { goal } = v, { stand, seat, look, friend } = goal;
    v.act = goal.act;
    v.left = v.plays && !v.plays.slow ? 3 + Math.random() * 5 : 14 + Math.random() * 26;
    v.line = pick(v.act.lines);
    if (seat) v.pos = [...seat];
    const aim = look ? [look[0] + 0.5, look[2] + 0.5] : null;
    if (aim && Math.hypot(aim[0] - v.pos[0], aim[1] - v.pos[2]) > 0.1) v.yaw = Math.atan2(v.pos[0] - aim[0], v.pos[2] - aim[1]);
    if (friend && !friend.path.length && friend.act && (OUTSIDE.includes(friend.act) || IN_SEA.includes(friend.act))) {
      friend.act = v.act;
      friend.line = pick(v.act.lines);
      friend.left = v.left;
      friend.yaw = v.yaw + Math.PI;
    }
    const { pet } = v;
    if (!pet) return;
    // Pets being looked after stand in front of their person. The others wait nearby.
    const near = [];
    for (const [a, b] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) if (this.free(stand[0] + a, stand[1], stand[2] + b, v.swims)) near.push([stand[0] + a + 0.5, stand[1], stand[2] + b + 0.5]);
    pet.spot = v.act.name === "pet" && near.length ? pick(near) : near.find(c => Math.hypot(c[0] - pet.pos[0], c[2] - pet.pos[2]) < 1.2) ?? near[0] ?? null;
    if (v.act.name === "pet" && pet.spot) v.yaw = Math.atan2(v.pos[0] - pet.spot[0], v.pos[2] - pet.spot[2]);
  }

  // ---------- When you hurt them, in Survival ----------
  // Gets somebody ready to be hit.
  ready(v) {
    if (!v.full) Object.assign(v, { health: 20, full: 20, vel: [0, 0, 0], flash: 0, mad: false });
    return v;
  }
  anger(v) {
    this.ready(v);
    v.lost = 0;
    if (v.mad) return;
    if (v.act && v.goal?.seat) v.pos = v.goal.stand.map((n, i) => i === 1 ? n : n + 0.5); // get up first
    Object.assign(v, { mad: true, bite: 0.6, look: 0, sees: false, was: v.job || v.sells ? { act: v.act, pos: [...v.goal.stand], yaw: v.yaw } : null, act: null, path: [], vel: [0, 0, 0] });
    this.fight?.spotted(v);
  }
  // Back to what they were doing.
  calm(v, away = false) {
    if (!v.mad) return;
    Object.assign(v, { mad: false, health: v.full, path: [], act: null, left: 0 });
    if (v.was) Object.assign(v, { act: v.was.act, yaw: v.was.yaw, pos: v.was.pos.map((n, i) => i === 1 ? n : n + 0.5) });
    else if (v.plays) this.play(v, !away);
    else if (away) this.appear(v);
    else this.choose(v, this.night);
    if (v.act || v.path.length) return;
    v.goal = { ...this.outside(v, v.pos.map(Math.floor)), look: null };
    this.begin(v);
  }
  // Returns true if they've had enough. Then they run off to another part of town.
  strike(v, damage) {
    this.anger(v);
    v.health -= damage;
    v.flash = 0.2;
    if (v.health > 0) return false;
    this.calm(v, true);
    return true;
  }
  rage(v, player, dt) {
    const { town } = v.home, cell = v.pos.map((n, i) => Math.floor(n + (i === 1 ? 0.3 : 0))), to = player.pos.map((n, i) => n - v.pos[i]), flat = Math.hypot(to[0], to[2]);
    v.flash = Math.max(0, v.flash - dt);
    v.bite = Math.max(0, v.bite - dt);
    v.look -= dt;
    if (v.look <= 0) {
      v.look = 0.25;
      const eyes = [v.pos[0], v.pos[1] + 1.5, v.pos[2]], way = [to[0], player.pos[1] + 1.1 - eyes[1], to[2]], far = Math.hypot(...way) || 1;
      v.sees = !this.world.raycast(eyes, way.map(n => n / far), far, true);
    }
    v.lost = v.sees ? 0 : v.lost + dt;
    if (!this.fight || flat > 28 || v.lost > 9 || Math.max(Math.abs(v.pos[0] - town.x), Math.abs(v.pos[2] - town.z)) > town.half + 20) return this.calm(v);
    if (flat > 0.1) v.yaw = turn(v.yaw, Math.atan2(-to[0], -to[2]), dt * 10);
    if (flat < 1.35 && Math.abs(to[1]) < 1.5 && v.sees && !v.bite) {
      v.bite = 1.3;
      if (!this.slapped) { this.slapped = 0.6; this.fight.bite(v, 1); } // never a whole crowd at once
    }
    if (v.swims) {
      const far = Math.hypot(...to), go = Math.min(3 * dt, Math.max(0, far - 0.9)), next = v.pos.map((n, i) => n + to[i] / (far || 1) * go);
      if (this.free(...next.map(Math.floor), true)) v.pos = next;
      else v.lost += dt * 2; // you're on dry land
      return;
    }
    // Straight at you, or around the walls when something's in the way
    let goal = [player.pos[0], player.pos[2]];
    if (v.sees && Math.abs(to[1]) < 1.6) v.path = [];
    else {
      if (!this.planned) {
        this.planned = 0.5;
        const land = this.free(...cell) ? this.reach(cell) : null, end = player.pos.map((n, i) => Math.floor(n + (i === 1 ? 0.3 : 0)));
        v.path = land?.has(end) ? land.to(end).slice(1) : [];
      }
      while (v.path.length && Math.hypot(v.path[0][0] + 0.5 - v.pos[0], v.path[0][2] + 0.5 - v.pos[2]) < 0.3) v.path.shift();
      if (v.path.length) goal = [v.path[0][0] + 0.5, v.path[0][2] + 0.5];
    }
    const dx = goal[0] - v.pos[0], dz = goal[1] - v.pos[2], away = Math.hypot(dx, dz) || 1, speed = flat < 0.95 ? 0 : 3.7;
    if (v.wall && v.grounded && speed) v.vel[1] = 8.4;
    v.vel = [dx / away * speed, this.world.get(...cell) === WATER ? 2.5 : Math.max(v.vel[1] - 26 * dt, -30), dz / away * speed];
    v.grounded = false;
    moveAxis(this.world, v, 1, v.vel[1] * dt);
    const hitX = moveAxis(this.world, v, 0, v.vel[0] * dt), hitZ = moveAxis(this.world, v, 2, v.vel[2] * dt);
    v.wall = hitX || hitZ;
    v.walked += speed * dt * 2.6;
    v.trail = [...v.pos];
    if (v.pet) v.pet.spot = v.trail;
  }

  // In Survival, fight has { spotted(villager), bite(villager, harm) } for when they're angry with you.
  update(player, night, dt, fight = null) {
    Object.assign(this, { fight, night, slapped: Math.max(0, (this.slapped ?? 0) - dt), planned: Math.max(0, (this.planned ?? 0) - dt) });
    this.list = [];
    let planned = false; // only one person works out a way each time, to keep things quick
    for (const home of this.towns) {
      const { town } = home;
      if (Math.max(Math.abs(player.pos[0] - town.x), Math.abs(player.pos[2] - town.z)) > town.half + NEARBY || !this.world.loaded(town.x, town.z)) continue;
      if (!home.people) this.settle(home);
      if (town.camp && (home.age -= dt) <= 0) this.survey(home);
      for (const v of home.people) {
        this.list.push(v);
        v.clock += dt;
        if (v.stunned > 0) { v.stunned -= dt; continue; }
        if (v.mad) { this.rage(v, player, dt); if (v.pet) this.follow(v, dt); continue; }
        if (v.flash) v.flash = 0;
        if (v.job) { this.barber(v); if (v.job) continue; }
        if (v.sells) { if (this.world.get(...v.sells) === TILL && this.free(...v.goal.stand)) continue; v.sells = null; v.left = 0; }
        if (v.act) {
          v.left -= dt;
          if (night && v.act.name === "sleep") v.left = Math.max(v.left, 1);
          if (!planned && (v.left <= 0 || !this.free(...v.goal.stand, v.swims) || v.goal.block && AT_BLOCK[this.world.get(...v.goal.block)] !== v.act)) {
            planned = true;
            if (v.act === HAIRCUT && v.left <= 0) this.restyle(v);
            if (v.act === TRYING_ON && v.left <= 0) this.redress(v);
            if (v.goal.seat) v.pos = v.goal.stand.map((n, i) => i === 1 ? n : n + 0.5); // get up first
            this.choose(v, night);
          }
        } else if (!planned && !this.free(...v.path[0], v.swims)) { // someone built in the way
          planned = true;
          this.choose(v, night);
        } else if (v.swims) this.swim(v, dt);
        else this.walk(v, dt);
        if (v.pet) this.follow(v, dt);
      }
    }
  }

  walk(v, dt) {
    const [x, y, z] = v.path[0], dx = x + 0.5 - v.pos[0], dz = z + 0.5 - v.pos[2], away = Math.hypot(dx, dz), go = Math.min(away, SPEED * dt);
    if (away > 0.01) {
      v.pos[0] += dx / away * go;
      v.pos[2] += dz / away * go;
      v.yaw = turn(v.yaw, Math.atan2(-dx, -dz), dt * 9);
    }
    v.pos[1] += (y > v.pos[1] ? 1 : -1) * Math.min(Math.abs(y - v.pos[1]), dt * 4.5);
    v.walked += go * 3.6;
    if (away - go > 0.02) return;
    v.trail = [x + 0.5, y, z + 0.5];
    v.path.shift();
    if (v.path.length > 1 && v.pet) v.pet.spot = v.trail;
    if (!v.path.length) this.begin(v);
  }

  swim(v, dt) {
    const [x, y, z] = v.path[0], to = [x + 0.5 - v.pos[0], y - v.pos[1], z + 0.5 - v.pos[2]], away = Math.hypot(...to), go = Math.min(away, 2.1 * dt);
    if (away > 0.01) for (let i = 0; i < 3; i++) v.pos[i] += to[i] / away * go;
    // Look a few cells ahead, so that zigzags look like a curve.
    const far = v.path[Math.min(4, v.path.length - 1)], dx = far[0] + 0.5 - v.pos[0], dz = far[2] + 0.5 - v.pos[2];
    if (Math.hypot(dx, dz) > 0.3) v.yaw = turn(v.yaw, Math.atan2(-dx, -dz), dt * 3);
    if (away - go > 0.02) return;
    v.trail = [x + 0.5, y, z + 0.5];
    v.path.shift();
    if (v.path.length > 1 && v.pet) v.pet.spot = v.trail;
    if (!v.path.length) this.begin(v);
  }

  follow(v, dt) {
    const { pet } = v, goal = pet.spot ?? v.pos, dx = goal[0] - pet.pos[0], dz = goal[2] - pet.pos[2], away = Math.hypot(dx, dz);
    if (away > 7) pet.pos = [...goal];
    pet.moving = away > 0.08;
    if (pet.moving) {
      const go = Math.min(away, SPEED * (away > 1.6 ? 1.7 : 1) * dt);
      pet.pos[0] += dx / away * go;
      pet.pos[2] += dz / away * go;
      pet.yaw = turn(pet.yaw, Math.atan2(-dx, -dz), dt * 9);
      pet.walked += go * 5;
    } else if (v.act) pet.yaw = turn(pet.yaw, Math.atan2(pet.pos[0] - v.pos[0], pet.pos[2] - v.pos[2]), dt * 5);
    pet.pos[1] += (goal[1] - pet.pos[1]) * Math.min(1, dt * 9);
    if (pet.spot && v.act?.pose !== "sleep") return;
    pet.pos[1] = Math.max(pet.pos[1], goal[1]);
  }

  // The person being pointed at, or null.
  at(eyes, dir, reach) {
    let best = null, least = reach;
    for (const v of this.list) {
      const lying = v.act?.pose === "sleep", to = [v.pos[0] - eyes[0], v.pos[1] + (lying ? 0.7 : 1) - eyes[1], v.pos[2] - eyes[2]];
      const along = to[0] * dir[0] + to[1] * dir[1] + to[2] * dir[2], miss = to.map((n, i) => n - dir[i] * along);
      if (along > 0 && along < least && Math.hypot(miss[0], miss[2]) < 0.45 && Math.abs(miss[1]) < 0.95) { least = along; best = v; }
    }
    return best && { person: best, distance: least };
  }

  doing(v) {
    if (v.mad) return "very angry with you";
    if (!v.act) return v.swims ? "out for a swim" : "out for a walk";
    return v.act.name === "pet" ? `${v.act.doing} ${v.pet.name} the ${v.pet.type.name}` : v.act.doing;
  }
  talk(v) {
    if (v.mad) return `${v.name} is much too angry to talk!`;
    if (v.act?.name === "chat" || v.act && v.act.pose !== "sleep" && !v.goal.seat && !v.goal.look && !v.pet) v.wave = 1.5;
    return `${v.name}: "${(v.act ? v.line : pick(v.swims ? SWIMMING : WALKING)).replaceAll("$P", v.pet?.name ?? "")}"`;
  }
}

function turn(from, to, most) {
  const gap = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + Math.max(-most, Math.min(most, gap));
}
