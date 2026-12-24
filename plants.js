// The plants. Each line is: name | form | where it grows wild | stem and leaf colour | flower colour.
// Where: g grassland, s snow, d desert, b beach, w under water, p the prehistoric lands, - only from the block picker.
// Block numbers are saved in worlds, so keep the order. Add new plants at the end of blocks.js instead.

const LIST = `
Dandelion|flower|g|4f9a3a|f8d820
Daisy|flower|g|4f9a3a|fafafa
Common poppy|flower|g|5a9a44|e02c20
Red rose|bush|g|2f7a34|d81c30
White rose|bush|g|2f7a34|fafaf4
Yellow rose|bush|g|2f7a34|f8d040
Pink rose|bush|g|2f7a34|f48ab0
Red tulip|tulip|g|4a9a4a|e02c30
Yellow tulip|tulip|g|4a9a4a|f8d030
Pink tulip|tulip|g|4a9a4a|f490b8
Purple tulip|tulip|g|4a9a4a|7a3ab0
Sunflower|sunflower|g|4a8a34|f8c818
Lavender|spike|g|7a9a7a|9a70d8
Foxglove|spike|g|4a8a40|d060a8
Lupine|spike|g|4a8a40|5a60d8
Hyacinth|spike|g|4a9a44|6a78e8
Snapdragon|spike|g|4a9a44|f07060
Bluebell|bells|g|4a9a44|5a70e0
Lily of the valley|bells|g|3a8a3a|fafafa
Daffodil|flower|g|4a9a4a|f8e040
Iris|tulip|g|4a8a54|5a40c0
Orchid|bells|g|3a8a44|e080d8
Easter lily|tulip|g|4a9a44|fafaf0
Tiger lily|flower|g|4a9a44|f07820
Marigold|flower|g|4a8a34|f89818
Zinnia|flower|g|4a8a34|e83878
Carnation|flower|g|6a9a7a|f06088
Peony|bush|g|3a7a3a|f4a0c0
Hydrangea|bush|g|3a7a3a|6a90e8
Camellia|bush|g|2a6a34|e84060
Azalea|bush|g|3a7a3a|e858a0
Lilac|bush|g|4a8a44|b890e0
Hibiscus|bush|gb|3a8a3a|f04050
Violet|flower|g|3a7a3a|6a38c0
Pansy|flower|g|3a7a3a|8848c8
Forget-me-not|flower|g|4a8a4a|68a8f0
Buttercup|flower|g|4a9a3a|f8e030
Cornflower|flower|g|5a8a5a|3858e0
Chrysanthemum|flower|g|4a7a3a|e8a030
Aster|flower|g|4a7a3a|a878e0
Red clover|clover|g|4a9a3a|d878a8
Four-leaf clover|clover|g|3fa53a|3fa53a
Tall grass|grass|g|6aaa44|6aaa44
Wheat|grass|g|c8a848|e8c868
Corn|cane|g|5a9a34|f0d048
Sugar cane|cane|gb|7ab854|9ad070
Bamboo|cane|g|6ab044|8ac85c
Bracken fern|fern|g|4a8a34|5a9a40
Maidenhair fern|fern|g|6ab84c|7ac85c
Ostrich fern|fern|g|3a7a34|4a9a44
Moss|clover|gs|5a8a34|6a9a40
Mint|clover|g|48a860|58b870
Ivy|clover|g|2a6a34|3a8044
Thistle|flower|g|6a8a6a|a848b0
Stinging nettle|spike|g|4a7a34|6a9a50
Milkweed|flower|g|6a9a64|e090b0
Cattail|cattail|g|6a9a4a|7a4a24
Pampas grass|grass|g|a8a868|f0e8d0
Venus flytrap|trap|g|5aa83a|e04858
Pitcher plant|pitcher|g|6aa83a|a83048
Button mushroom|mushroom|g|e8dcc8|f0e8dc
Fly agaric|mushroom|g|f0ece0|e02820
Chanterelle|mushroom|g|f0b850|f0a030
Morel|mushroom|g|e0d0b0|8a6a44
Blue milk mushroom|mushroom|g|6a90d0|4a70c8
Strawberry plant|fruit|g|4a9a3a|e02838
Tomato plant|fruit|g|4a8a34|e83820
Blueberry bush|fruit|g|3a7a44|3a50b8
Pumpkin|gourd|g|4a8a34|e88020
Watermelon|gourd|g|3a7a34|3a9a44
Carrot|crop|g|4aa03a|f08020
Lettuce|crop|g|7ac84a|8ad85a
Cabbage|crop|g|7ab87a|a0d0a0
Saguaro cactus|saguaro|d|4a8a44|f8f0f4
Barrel cactus|barrel|d|5a9a44|f8d040
Prickly pear|pear|d|5a9a5a|e04880
Christmas cactus|barrel|d|3a8a44|f05890
Hedgehog cactus|barrel|d|4a7a4a|e04898
Aloe vera|rosette|d|6aa87a|6aa87a
Agave|rosette|d|7a9aa0|7a9aa0
Echeveria|rosette|d|9ab8a8|e8a0a0
Yucca|rosette|d|7a9a54|f4f0dc
Desert marigold|flower|d|9aa888|f8d830
Tumbleweed|tumble|d|b89860|c8a870
Joshua tree|saguaro|d|7a6a44|7a9a4a
Snowdrop|bells|s|5a9a5a|fafafa
Crocus|tulip|s|5a9a5a|9a60d8
Winter aconite|flower|s|4a8a44|f8d830
Edelweiss|flower|s|9ab09a|f8f8f0
Holly|fruit|s|1f5a2c|e02428
Arctic poppy|flower|s|7a9a6a|f8e060
Heather|spike|s|6a7a5a|c878b8
Poinsettia|bush|s|2a6a34|e02430
Cotton grass|grass|s|8a9a64|fafafa
Reindeer lichen|clover|s|b8c0a8|d0d8c0
Beach morning glory|flower|b|4a9a5a|c878d8
Sea oats|grass|b|a8a860|e0c880
Sea lavender|spike|b|7a9a8a|b8a0e0
Pineapple|pineapple|b|5a9a54|e0a030
Bird of paradise flower|spike|b|3a8a54|f88820
Giant kelp|kelp|w|6a7a24|7a8a2c
Eelgrass|grass|w|3a9a4a|4aa85a
Sea lettuce|clover|w|58c048|68d058
Red algae|fern|w|a83848|c04858
Brain coral|barrel|w|d8a878|e8c098
Staghorn coral|coral|w|f0c050|f8d878
Fire coral|coral|w|e88028|f8a848
Blue coral|coral|w|3a70e0|6a98f0
Pink sea fan|coral|w|f068a8|f898c8
Purple tube coral|tubes|w|8a48c8|b080e8
Sea anemone|anemone|w|e85888|f8c0d0
Green anemone|anemone|w|58c878|a8f0a0
Yellow sea sponge|tubes|w|f0d030|c8a820
Cycad|rosette|p|4a7a34|c87830
Giant horsetail|cane|p|5a9a44|2a4a24
Tree fern sapling|fern|p|3a8a34|5ab04a
Seed fern|fern|p|7a9a34|a8b850
Club moss|spike|p|3a7a3a|7aa850
Ancient magnolia|bush|p|2f6a34|f4e8ec
Ginkgo sapling|clover|p|a8c040|e8d040
Ancient conifer sapling|cattail|p|2a6a44|3a8050
Dinosaur egg|egg|-|d8c8a0|8a6a44
`;

const T = 14; // a plain pale tile, coloured in
const hex = text => parseInt(text, 16);
const FORMS = {
  flower: (l, p) => [[7.5, 0, 7.5, 8.5, 9, 8.5, l], [8.5, 2, 7, 11, 3, 9, l], [5, 4, 7, 7.5, 5, 9, l], [5, 9, 7, 11, 11, 9, p], [7, 9, 5, 9, 11, 11, p], [7, 10, 7, 9, 11.6, 9, p === 0xf8d820 ? 0xe89818 : 0xf0b828]],
  tulip: (l, p) => [[7.5, 0, 7.5, 8.5, 9, 8.5, l], [5.5, 0, 7.5, 6.5, 6, 8.5, l], [9.5, 0, 7.5, 10.5, 5, 8.5, l], [6, 9, 6, 10, 12, 10, p], [6, 12, 6, 7.2, 13.5, 7.2, p], [8.8, 12, 8.8, 10, 13.5, 10, p], [6, 12, 8.8, 7.2, 13.5, 10, p], [8.8, 12, 6, 10, 13.5, 7.2, p]],
  bush: (l, p) => [[3, 0, 3, 13, 11, 13, l], [5, 11, 5, 11, 13, 11, l], ...[[2.4, 5, 6], [11, 8, 4], [6, 4, 2.4], [9, 8, 11], [4, 12, 6], [9, 12.4, 8], [11, 3, 9], [4, 7, 11]].map(([x, y, z]) => [x, y, z, x + 2.6, y + 2.6, z + 2.6, p])],
  spike: (l, p) => [[5, 6], [10, 9], [7, 11]].flatMap(([x, z], i) => [[x, 0, z, x + 0.8, 8, z + 0.8, l], [x - 0.7, 6, z - 0.7, x + 1.5, 12 + i, z + 1.5, p], [x - 0.2, 12 + i, z - 0.2, x + 1, 14.5 + i, z + 1, p]]),
  bells: (l, p) => [[7.5, 0, 7.5, 8.5, 11, 8.5, l], [4, 0, 7, 5.5, 8, 9, l], [10.5, 0, 7, 12, 7, 9, l], [5, 10, 7.6, 11, 10.8, 8.4, l], [4.4, 7.4, 7, 6.4, 9.8, 9, p], [9.6, 7.4, 7, 11.6, 9.8, 9, p], [7, 8, 5, 9, 10.4, 7, p]],
  sunflower: (l, p) => [[7.3, 0, 7.3, 8.7, 20, 8.7, l], [8.7, 7, 6.5, 13, 8, 9.5, l], [3, 11, 6.5, 7.3, 12, 9.5, l], [3.5, 18, 6, 12.5, 27, 7.4, p], [2.4, 20, 6.2, 13.6, 25, 7.2, p], [5.5, 20, 5.4, 10.5, 25, 6.2, 0x5a3418]],
  clover: (l, p) => [[2, 3], [9, 2], [6, 7], [11, 9], [3, 11], [8, 12]].flatMap(([x, z], i) => [[x + 1, 0, z + 1, x + 1.6, 2 + i % 3, z + 1.6, l], [x, 2 + i % 3, z, x + 3, 3 + i % 3, z + 3, i % 3 ? l : p]]),
  grass: (l, p) => [[2, 4, 9], [5, 9, 12], [8, 3, 13], [11, 7, 10], [7, 12, 11], [12, 12, 8], [4, 13, 10], [9, 8, 14]].flatMap(([x, z, h]) => [[x, 0, z, x + 0.9, h, z + 0.9, l], [x - 0.2, h - 1, z - 0.2, x + 1.1, h + 1.5, z + 1.1, p]]),
  cane: (l, p) => [[4, 5], [10, 4], [7, 10]].flatMap(([x, z], i) => [[x, 0, z, x + 1.8, 22 + i * 4, z + 1.8, l], ...[6, 13, 20].map(y => [x - 0.2, y, z - 0.2, x + 2, y + 0.8, z + 2, p]), [x + 1.8, 9 + i * 4, z + 0.4, x + 5, 10 + i * 4, z + 1.4, l], [x - 3, 15 + i * 2, z + 0.4, x, 16 + i * 2, z + 1.4, l]]),
  fern: (l, p) => [[7, 0, 7, 9, 8, 9, l], ...[[1, 0], [-1, 0], [0, 1], [0, -1]].flatMap(([a, b], i) => [2, 4.5, 7].map((r, k) => [8 + a * r - (a ? 1.4 : 1.8), 7 - k * 1.4, 8 + b * r - (b ? 1.4 : 1.8), 8 + a * r + (a ? 1.4 : 1.8), 8 - k * 1.4, 8 + b * r + (b ? 1.4 : 1.8), (i + k) % 2 ? l : p]))],
  mushroom: (l, p) => [[7, 0, 7, 9.4, 6, 9.4, l], [4, 6, 4, 12.4, 8.5, 12.4, p], [5.4, 8.5, 5.4, 11, 10, 11, p], [2.4, 0, 10.4, 3.8, 3, 11.8, l], [1.4, 3, 9.4, 4.8, 4.8, 12.8, p], ...(p === 0xe02820 ? [[4.6, 8.5, 5, 6, 8.9, 6.4, 0xffffff], [9, 10, 8, 10.4, 10.4, 9.4, 0xffffff], [6, 7, 3.7, 7.4, 8.2, 4.1, 0xffffff], [10, 6.6, 3.7, 11, 7.6, 4.1, 0xffffff]] : [])],
  cattail: (l, p) => [[5, 6], [9, 9], [11, 4]].flatMap(([x, z], i) => [[x, 0, z, x + 0.8, 16 + i * 2, z + 0.8, l], [x - 0.6, 11 + i * 2, z - 0.6, x + 1.4, 15 + i * 2, z + 1.4, p]]),
  trap: (l, p) => [[3, 4], [10, 5], [6, 10]].flatMap(([x, z], i) => [[x + 1, 0, z + 1, x + 1.8, 4 + i, z + 1.8, l], [x - 0.4, 4 + i, z, x + 3.2, 5 + i, z + 3, l], [x, 5 + i, z + 0.3, x + 2.8, 5.4 + i, z + 2.7, p], [x - 0.4, 5 + i, z + 2.4, x + 3.2, 8 + i, z + 3, l], [x, 5.4 + i, z + 2.2, x + 2.8, 7.6 + i, z + 2.4, p]]),
  pitcher: (l, p) => [[4, 5, 9], [9, 4, 11], [8, 10, 8]].flatMap(([x, z, h]) => [[x, 0, z, x + 3, h, z + 3, l], [x - 0.4, h, z - 0.4, x + 3.4, h + 1, z + 3.4, p], [x, h + 1, z + 2.4, x + 3, h + 4, z + 3, p]]),
  fruit: (l, p) => [[4, 0, 4, 12, 9, 12, l], [6, 9, 6, 10, 11, 10, l], ...[[3, 4, 6], [6, 2, 3], [11.4, 5, 8], [9, 6, 3], [6, 5, 11.4], [3, 6, 10], [8, 10, 5.4]].map(([x, y, z]) => [x, y, z, x + 1.8, y + 1.8, z + 1.8, p])],
  gourd: (l, p) => [[3, 0, 3, 13, 9, 13, p], ...(p === 0x3a9a44 ? [4, 7.4, 11] : []).map(x => [x, 0.2, 2.9, x + 1, 9.1, 13.1, 0x1f6a2c]), ...(p === 0xe88020 ? [5.4, 9.6] : []).map(x => [x, 0.2, 2.9, x + 0.8, 9.1, 13.1, 0xc86818]), [7.2, 9, 7.2, 8.8, 11.5, 8.8, l]],
  crop: (l, p) => [[4, 4], [10, 5], [7, 10]].flatMap(([x, z]) => [[x, 0, z, x + 2.6, 2, z + 2.6, p], [x - 0.6, 2, z + 0.6, x + 3.2, 5, z + 2, l], [x + 0.6, 2, z - 0.6, x + 2, 6, z + 3.2, l]]),
  saguaro: (l, p) => [[6, 0, 6, 10, 26, 10, l], [2, 11, 7, 6, 13.4, 9.4, l], [2, 13, 7, 4.4, 20, 9.4, l], [10, 8, 7, 14, 10.4, 9.4, l], [11.6, 10, 7, 14, 18, 9.4, l], [6.6, 26, 6.6, 9.4, 27.2, 9.4, p], [2.2, 20, 7.2, 4.2, 21, 9.2, p], [11.8, 18, 7.2, 13.8, 19, 9.2, p]],
  barrel: (l, p) => [[3, 0, 3, 13, 9, 13, l], [4.4, 9, 4.4, 11.6, 11, 11.6, l], ...[4, 7.4, 10.8].flatMap(a => [[a, 0.5, 2.7, a + 1.2, 9.2, 13.3, p], [2.7, 0.5, a, 13.3, 9.2, a + 1.2, p]]), [6.4, 11, 6.4, 9.6, 12.4, 9.6, p]],
  pear: (l, p) => [[5, 0, 7, 11, 7, 9, l], [1.4, 6, 7, 6, 12, 9, l], [9.4, 7, 7, 14, 14, 9, l], [5.4, 12, 7.2, 9.4, 17, 8.8, l], [2.4, 12, 7.2, 4, 13.6, 8.8, p], [11, 14, 7.2, 12.6, 15.6, 8.8, p], [6.6, 17, 7.2, 8.2, 18.4, 8.8, p]],
  rosette: (l, p) => [[6, 0, 6, 10, 9, 10, l], [7, 9, 7, 9, 12, 9, p], ...[[1, 0], [-1, 0], [0, 1], [0, -1]].flatMap(([a, b]) => [[3, 3, 1.4], [5, 6, 1]].map(([r, y, s]) => [8 + a * r - s, y - 2, 8 + b * r - s, 8 + a * r + s, y + 2, 8 + b * r + s, y > 4 ? p : l]))],
  tumble: (l, p) => [[3, 1, 6, 13, 11, 7, l], [6, 1, 3, 7, 11, 13, p], [9, 1, 3, 10, 11, 13, l], [3, 1, 9, 13, 11, 10, p], [3, 4, 3, 13, 5, 13, l], [3, 8, 3, 13, 9, 13, p]],
  pineapple: (l, p) => [[5, 2, 5, 11, 11, 11, p], [7, 11, 7, 9, 16, 9, l], [5, 11, 7, 11, 13, 9, l], [7, 11, 5, 9, 13, 11, l], [1, 0, 7, 15, 2.4, 9, l], [7, 0, 1, 9, 2.4, 15, l]],
  kelp: (l, p) => [[4, 5, 34], [10, 9, 42], [7, 12, 27]].flatMap(([x, z, h], i) => [[x, 0, z, x + 0.9, h, z + 0.9, l], ...Array.from({ length: Math.floor(h / 6) }, (_, k) => [x + (k % 2 ? 0.9 : -3), 3 + k * 6, z, x + (k % 2 ? 3.9 : 0), 6 + k * 6, z + 0.8, (k + i) % 2 ? l : p])]),
  coral: (l, p) => [[7, 0, 7, 9, 7, 9, l], [3, 5, 7.2, 13, 6.6, 8.8, l], [3, 6, 7.2, 4.6, 12, 8.8, l], [11.4, 6, 7.2, 13, 14, 8.8, l], [7.2, 7, 3, 8.8, 8.6, 13, l], [7.2, 8, 3, 8.8, 13, 4.6, l], [7.2, 8, 11.4, 8.8, 11, 13, l], [7.2, 7, 7.2, 8.8, 15, 8.8, l],
    [3, 12, 7.2, 4.6, 13, 8.8, p], [11.4, 14, 7.2, 13, 15, 8.8, p], [7.2, 13, 3, 8.8, 14, 4.6, p], [7.2, 11, 11.4, 8.8, 12, 13, p], [7.2, 15, 7.2, 8.8, 16, 8.8, p]],
  tubes: (l, p) => [[3, 4, 9], [8, 3, 13], [6, 9, 11], [11, 9, 7]].flatMap(([x, z, h]) => [[x, 0, z, x + 3, h, z + 3, l], [x + 0.6, h, z + 0.6, x + 2.4, h + 0.3, z + 2.4, p]]),
  egg: (l, p) => [[4, 0, 4, 12, 9, 12, l], [5, 9, 5, 11, 12, 11, l], [3.9, 3, 6, 6, 5, 8, p], [9, 6, 3.9, 11, 8, 6, p], [10, 2, 9, 12.1, 4, 11, p], [6, 5, 10, 8, 7, 12.1, p]],
  anemone: (l, p) => [[4, 0, 4, 12, 4, 12, l], ...[[4, 4], [7, 4], [10, 4], [4, 7], [7, 7], [10, 7], [4, 10], [7, 10], [10, 10]].flatMap(([x, z], i) => [[x + 0.4, 4, z + 0.4, x + 1.6, 8 + i % 3, z + 1.6, l], [x + 0.2, 8 + i % 3, z + 0.2, x + 1.8, 9.4 + i % 3, z + 1.8, p]])],
};

// The ones you can eat: how much hunger each fills, and what to call it once it's picked.
const EDIBLE = { "Carrot": [4], "Lettuce": [3], "Cabbage": [3], "Corn": [5], "Pumpkin": [6], "Watermelon": [6], "Pineapple": [6], "Prickly pear": [3],
  "Strawberry plant": [4, "Strawberries"], "Tomato plant": [4, "Tomatoes"], "Blueberry bush": [4, "Blueberries"] };

export const PLANTS = LIST.trim().split("\n").map(line => {
  const [name, form, grows, leaf, flower] = line.split("|");
  // A box's last value colours the tile in.
  const [food, meal] = EDIBLE[name] ?? [];
  return { name, plant: grows, ...(food && { food, meal: meal ?? name }), thin: true, shape: FORMS[form](hex(leaf), hex(flower)).map(box => [...box.slice(0, 6), T, box[6]]) };
});
