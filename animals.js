// The animals: every species and its types, where they live, and how they move. Their 3D shapes are in creatures.js.

import { BLOCKS, WATER, GRASS, SNOW, SAND, LAVA, LEAVES, RED_ROCK, BLACK_ROCK, MUD } from "./blocks.js";
import { WATER_TOP, H } from "./world.js";
import { moveAxis, blocked } from "./physics.js";

// Each line is: species | plan | homes | size | features | types.
// Homes: g grassland, s snow, d desert, b beach, t towns, w under water, f floats on water, a in the air.
// A type is a name, a main colour, a second colour, and sometimes its own pattern or features.
// Plans are the body shapes in creatures.js.
// Patterns: spots, stripes, patches, tips (ends of ears, tail and fins).
const LIST = `
Dog|quad|gt|0.55|flop tail|Labrador retriever e3c288 f0dcb0;Golden retriever d99a4a efc98a fluffy;Dalmatian f4f4f0 202020 spots;German shepherd a8733c 2a2420 patches pointed;Siberian husky 6f7780 f4f4f0 patches pointed bushy;Poodle f0ece4 ffffff fluffy;Beagle b5713a f4f4f0 patches;Black Labrador 26262a 3a3a40;Border collie 26262a f4f4f0 patches;Corgi d58b45 f4f4f0 patches pointed low;Dachshund 7a4424 a8683c low long;Pug d9bc8c 2b2622 tips;Bulldog e2c9a4 f4f4f0 patches wide;Shiba Inu d98a48 f4ead8 patches pointed bushy;Rottweiler 26221f a0622e tips wide;Boxer c08848 f4f0ea tips;Great Dane 6a6e78 8a8e98 legs tail;Chihuahua d8b078 f0e0c0 pointed small;Yorkshire terrier 5a5e6a c88848 fluffy small;Shih tzu f4f0e8 a87848 patches fluffy small;Pomeranian e89848 f8d0a0 pointed bushy fluffy small;Australian shepherd 6a7488 c87840 patches fluffy;Bernese mountain dog 1e1c1e c86a30 tips fluffy;Saint Bernard f4f0e8 a85a28 patches wide fluffy;Greyhound 9a9488 b8b4a8 legs;Doberman 1e1c1e a85c2c tips pointed legs;Samoyed fcfcf8 f0f0ec fluffy pointed bushy;Akita d88848 fafaf4 patches pointed bushy;Newfoundland 1c1a1c 2c2a2c wide fluffy;Cocker spaniel d89850 e8b878 fluffy;Jack Russell terrier fafaf6 b87038 patches small;Basset hound f4f0e8 a8602c patches low long;Boston terrier 1c1c20 fafafa patches pointed small;Maltese fcfcfa f0ece8 fluffy small;Weimaraner a89c94 c0b4ac;Vizsla c0683c d88858;Bloodhound a85c34 2a2220 patches;Irish setter a83c1c c85830 fluffy;French bulldog c8a880 2a2624 tips pointed small wide
Cat|quad|gt|0.36|pointed tail|Orange tabby dd8a3a f3c78a stripes;Black cat 1f1f24 2c2c34;Siamese eadfca 4a3a34 tips;Calico f4f0e8 cf7a34 patches;Tuxedo cat 202024 f4f4f4 patches;Maine coon 7a5a3c c9a678 fluffy bushy;Persian e9e4da ffffff fluffy;Russian blue 7c8794 8f9aa8;Bengal cat c98f4e 3b2616 spots;Sphynx e0b8a4 eccabb;Ragdoll f4ece0 6a5a58 tips fluffy;British shorthair 8a94a4 a0aab8 wide;Scottish fold b8b0a8 e0d8d0 flop;Abyssinian c07840 e0a870;Turkish angora fcfcfa f0ece8 fluffy;Grey tabby 9a9a98 4a4a4c stripes;Tortoiseshell cat 2a2220 d87830 patches;Norwegian forest cat 8a7058 f0e8dc patches fluffy bushy;Savannah cat d8a858 201a16 spots legs;Burmese cat 6a4434 8a6250;Birman f0e4d0 5a4a48 tips fluffy;Munchkin e8a860 fafaf4 patches low
Horse|quad|g|1.15|pointed mane tail legs|Bay horse 7a4426 1f1814 tips;Chestnut horse a4532a c06a38;Black horse 232326 121214;White horse f2f0ea dcd8ce;Palomino d8a656 f6ecd2 tips;Appaloosa e9e4dc 5b4030 spots;Pinto horse f0ebe2 7a4a2a patches;Clydesdale 6b3f24 f4f0e8 tips wide;Arabian horse a8a4a0 e8e4e0;Shire horse 26221f f4f0e8 tips wide;Mustang c89860 4a3424 tips;Buckskin horse d8b478 1e1a18 tips;Dapple grey horse 9aa0a6 d8dce0 spots;Friesian horse 141416 1c1c20 mane;Shetland pony 6a4028 d8a868 low fluffy small;Przewalski's horse c8985c 2a1e18 tips;Roan horse b08888 5a3838
Donkey|quad|gd|0.9|long mane tail legs|Grey donkey 8c8780 d8d2c8;Brown donkey 6d5140 cdbca6
Zebra|quad|gd|1|pointed mane tail legs|Plains zebra f2f0ea 1d1d20 stripes;Mountain zebra ece8de 26231f stripes
Cow|quad|g|1.05|flop horns tail wide|Holstein cow f4f4f0 1f1f22 patches;Jersey cow b98350 e9d2ae;Angus cow 26262a 36363c;Hereford cow 9a4a2a f4f0e6 patches;Highland cow b5652c d28a4c fluffy;Texas longhorn c98f5a f3ecdf patches;Brown Swiss cow a89480 e0d4c4;Charolais cow f4ecdc e8dcc4;Belted Galloway 1c1a1c fafafa stripes;Zebu d8d0c8 a8a098 hump;Ayrshire cow b8502c fafaf4 patches;Guernsey cow d88c44 fafaf4 patches;Shorthorn cow a03c28 c86a50;Yak 2a2220 5a4a40 fluffy horns;Watusi a85a30 e8c8a0 bighorn
Bison|quad|gs|1.25|horns hump wide fluffy|American bison 5a3a24 33221a;European bison 6b4a30 402b1e
Water buffalo|quad|gb|1.15|horns tail wide|Water buffalo 4a4a50 6a6a72;Cape buffalo 33302e 4a4440
Pig|quad|gt|0.6|flop snout wide low|Pink pig f0a8a8 e08c90;Hampshire pig 26262a f4f0ee patches;Potbelly pig 4a4448 5e565c low;Wild boar 5a4232 33261e fluffy tusk;Warthog 8a6a54 4a3428 tusk mane;Duroc pig a8502c c8704a;Berkshire pig 1e1c1e f8d8d0 tips;Gloucestershire old spot f8d8d0 2a2628 spots;Tamworth pig d87838 f0a068;Mangalica d8b888 e8d0a8 fluffy;Red river hog c8582c fafafa back bushy;Peccary 6a625c c8c0b4 fluffy;Babirusa 8a7868 a89888 tusk
Sheep|quad|gs|0.7|flop wide fluffy|White sheep f2efe6 3a3432 tips;Black sheep 2c2a2c 1e1c1e;Suffolk sheep f0ece0 1c1a1c tips;Bighorn sheep a98660 e8ddca curl;Merino sheep ece2cc d8c6a4;Merino ram f0e8d4 e8c8b0 curl;Jacob sheep f4f0e8 2a2624 patches bighorn;Icelandic sheep c8b498 7a6450 curl;Dall sheep fafaf6 e8dcc0 curl;Mouflon 8a5030 f0e8dc patches curl;Valais blacknose f8f6f0 161618 tips curl
Goat|quad|gs|0.65|flop horns|White goat f2eee6 d8d0c0;Alpine goat 8a6040 f0e8da patches;Pygmy goat 6a6460 2a2624 patches low;Mountain goat f6f4ee dcd8d0 fluffy;Alpine ibex 8a6c50 5a4434 bighorn;Nubian goat 7a3c20 f0e8dc patches;Angora goat faf6ea f0e8d4 fluffy;Boer goat fafaf4 a8502c tips;Nigerian dwarf goat 3a3434 e8dccc patches small;Saanen goat fcfcf8 f4ece0;Markhor b8a080 5a4838 bighorn;Fainting goat 1e1c1e fafafa patches
Llama|quad|gd|0.95|long neck fluffy legs|White llama f3eee2 e0d6c2;Brown llama 8a5a38 c89a6c patches;Alpaca d9b48a f0dcc0;Vicuna d09a5c f6eedf patches
Rabbit|quad|gs|0.3|longears hop|Cottontail rabbit 9a7a5a f4f0e8;White rabbit f6f4f0 f0b8b8 tips;Snowshoe hare f4f4f4 5a4a40 tips;Black rabbit 2a2a2e 38383e;Dutch rabbit f4f0ea 2c2a2c patches;Lop rabbit c89a68 ead2b0 flop;Angora rabbit fafaf6 e8e0d8 fluffy;Lionhead rabbit d8a870 b07838 bigmane;Flemish giant 8a8078 b0a8a0 huge;Netherland dwarf c8b098 f0e4d8 small;Rex rabbit 6a4a3a 8a6450;Himalayan rabbit f8f6f2 2c2624 tips;Harlequin rabbit e89a48 2a2624 patches;European rabbit a08868 f0ece0 tips;Desert cottontail c0a884 f4f0e4 tips;Swamp rabbit 6a5a44 c8b898;Pygmy rabbit 9a9488 d8d0c4 small;Black-tailed jackrabbit b0986c 1e1c1a tips legs;Arctic hare fafcfc 2a2a2e tips;European hare a87c4c e8dcc0 legs;English spot f8f8f4 2a2a2c spots;Chinchilla rabbit a8acb4 e0e4e8
Fox|quad|gsd|0.45|pointed bushy|Red fox d8692c f6efe4 tips;Arctic fox f6f8fa e4eaf0 fluffy;Fennec fox ecd0a0 fbf0dc longears;Grey fox 84848a c47a46 patches;Silver fox 34363c c8ccd2 tips;Swift fox d0a878 f0e4cc tips;Bat-eared fox 9a8a70 2a2624 longears tips;Corsac fox c8b090 f0e8d8;Tibetan fox b89868 a0a0a0 patches;Cape fox a8a098 c89a68 patches;Kit fox d8bc90 f4ead4 longears;Bengal fox b89a74 e8dcc0;Blanford's fox a8948a 3a3230 longears tips;Cross fox a85a28 2a2422 patches;Platinum fox e4e8ec a8b0b8 patches
Wolf|quad|gs|0.7|pointed bushy|Grey wolf 7c7f84 d4d2cc patches;Arctic wolf f2f4f6 dfe4e8;Black wolf 2a2a30 3e3e46;Red wolf a4683e d9b48e patches;Coyote b09470 e6d6ba patches;Black-backed jackal c08a50 3a3432 patches;Dingo d59a54 f2e2c4 tips
Bear|quad|gs|1.15|round wide fluffy|Grizzly bear 7a5030 5a3a24;Polar bear f6f6f0 e6e4d8;Black bear 26262a b08a60 tips;Giant panda f4f4f2 1e1e22 patches;Kodiak bear 8c5f3a 6a4426;Sun bear 2a2624 dfa850 patches
Red panda|quad|g|0.42|pointed bushy fluffy|Himalayan red panda b8512a f4ead8 tips;Chinese red panda 9a3e20 2a1c18 tips
Deer|quad|gs|0.9|flop antlers legs|White-tailed deer a8703e f4eee2 tips;Fallow deer c08550 f4efe4 spots;Red deer 9a5430 7a4024;Mule deer 947252 d8c8ae;Sika deer b5733c f6f0e2 spots;Reindeer 7c6452 e8e0d2 patches fluffy;Moose 4e3626 8a6a4e wide bighorn;Roe deer b06a38 f0e0c8 small;Axis deer c87c40 f8f4e8 spots;Sambar 6a4a34 8a6a50;Barasingha b87a3c e0c090;Muntjac a85a2c e8c8a0 small tusk;Black-tailed deer 8a6a4c 1e1c1a;Water deer c09860 f0e4cc small tusk;Pudu 7a3c20 9a5a34 small low;Marsh deer b85a28 1c1a1a tips;White fallow deer f4f0e6 e0d8c4;Elk 9a6a40 4a3020 mane;Musk deer 5a4636 8a7058 small tusk;Tufted deer 5a4a44 f0f0ec tips small
Antelope|quad|gd|0.8|pointed horns legs|Impala b9753f f2e6d2 patches;Springbok c98f55 f6f0e4 patches;Gemsbok b0a494 2a2624 patches;Pronghorn c0824a f6f2e8 patches;Blue wildebeest 6a6a70 2e2a2a mane
Lion|quad|gd|0.95|round tail|African lion d4a04e 7a4a22 bigmane;Lioness d8ab62 efd9ac;White lion f4eedc e0d2ae bigmane;Asiatic lion c08c48 4e301a bigmane
Tiger|quad|gs|0.95|round tail|Bengal tiger e08430 1e1a18 stripes;Siberian tiger eaa050 2a2420 stripes fluffy;White tiger f4f4f0 2c2c30 stripes;Sumatran tiger cf6a22 161210 stripes
Leopard|quad|gs|0.8|round tail|African leopard dfae5a 2a1e14 spots;Snow leopard dfe0de 55555a spots fluffy;Black panther 1c1c20 2a2a30;Jaguar d89a40 1e1610 spots wide;Clouded leopard c8a878 4a3a2c patches;Cheetah e6be72 1e1a16 spots legs
Wild cat|quad|gsd|0.6|pointed|Bobcat b08a62 3a2c22 spots;Canada lynx b4aa9c 2a2624 tips fluffy;Caracal c8844a 1e1a18 tips;Cougar c69a68 ead8bc tail;Serval dcae62 201a14 spots legs;Ocelot d6a45c 2a1e16 spots tail
Hyena|quad|gd|0.75|round mane|Spotted hyena b59a72 3c2e22 spots;Striped hyena bfae90 2a2420 stripes;Brown hyena 5a4030 cbb088 mane
Elephant|quad|gd|2|bigears trunk tusk wide tail|African elephant 86868a 9a9a9e;Asian elephant 74706e a08a80 flop;Woolly mammoth 5e3c24 7a5234 fluffy
Rhino|quad|gd|1.35|pointed nosehorn wide|White rhino 9a9a98 b0b0ae;Black rhino 5e5c5c 74706e;Indian rhino 86807c 6a6460 patches
Hippo|quad|gb|1.25|round wide low snout|Common hippo 80666a c0949a;Pygmy hippo 4a4044 7a686c low
Giraffe|quad|gd|1.4|pointed tallneck horns legs tail|Masai giraffe e2b866 6a3a1c spots;Reticulated giraffe f0d8a4 a4521f patches;Rothschild giraffe eed6a8 8a5228 spots
Camel|quad|d|1.25|round neck hump legs tail|Dromedary camel c89a5e a87c46;Bactrian camel 9a6c40 7a5030 twohump fluffy;White camel efe4cc d9c9a6
Kangaroo|quad|gd|0.8|pointed hop thicktail|Red kangaroo b0603a e8d4bc;Eastern grey kangaroo 8a8078 d8d0c4;Wallaby 7c5c46 b88a64 low;Tree kangaroo 8a4a2a e6b45a patches
Koala|quad|g|0.45|bigears wide fluffy|Queensland koala 9a9ca0 e8e8e6;Victorian koala 7c7468 d8d0c4
Wombat|quad|g|0.45|round wide low|Common wombat 6a4e3a 8a6a52;Hairy-nosed wombat 8c7c6c b8a896
Raccoon|quad|gt|0.4|pointed bushy|Common raccoon 7a7c80 222226 tips;Ringtail a88a64 2a2624 tips long
Skunk|quad|g|0.36|round bushy|Striped skunk 1e1e22 f4f4f4 back;Spotted skunk 1e1e22 f0f0f0 spots
Squirrel|quad|gt|0.24|pointed bushy hop|Red squirrel b0522a f4eadc;Grey squirrel 86868a e8e6e2;Black squirrel 26262a 34343a;Chipmunk b57a44 2a201a back;Prairie dog c09a68 e2cca4 round;Marmot 8a6a4a 4a3828 round wide
Mouse|quad|gt|0.18|bigears thintail|House mouse 8c8a88 e0b8b4;White mouse f4f4f2 f0b0b0;Brown rat 6e5442 d8a89c;Hamster dba860 f6efe2 patches round;Guinea pig b87a48 f4f0e8 patches round;Gerbil d2aa74 f4ead8;Chinchilla 9aa0aa e6e8ec fluffy;Capybara 9a6e46 7a5434 round wide;Fancy mouse c89870 f8f0e4 patches;Dormouse d89048 f8e0b8 fluffy;Harvest mouse d88c40 fafaf4;Field vole 7a5c40 a88a68 round;Lemming b07838 2a2220 patches round;Dwarf hamster a8a098 f4f0ea round small;Jerboa d8b078 fafaf0 longears hop;Mole 26242a f0b0a8 tips round;Shrew 6a5448 a89080 snout;Degu a07c50 e0c8a0;Agouti 8a5a30 c88848 round;Mara 8a7a68 f0ece4 patches legs
Hedgehog|quad|g|0.26|round spiny low|European hedgehog 6a5240 d9c0a0 tips;African pygmy hedgehog c8b8a4 f2e8dc tips;Porcupine 3a322c d8d0c4 spiny;Echidna 5a4430 c8a878 spiny
Badger|quad|gs|0.45|round wide low|European badger 77797c f4f4f2 back;Honey badger 1f1f22 d4d6d8 back;Wolverine 4a3426 a8845c patches bushy
Weasel|quad|gsb|0.3|round long low|River otter 6e4c34 c8a888 thicktail;Sea otter 5a4334 d8c8b4 thicktail;Ferret cdb898 4a3a30 tips;Ermine f6f6f2 26262a tips;Mink 3a2a20 4c382c;Beaver 6a4428 3a2a20 thicktail wide;Meerkat cda878 4a382a tips
Sloth|quad|g|0.5|round fluffy slow|Three-toed sloth 8c8068 d8ccb0;Two-toed sloth a88a64 dcc49c
Armadillo|quad|gd|0.4|longears shell low|Nine-banded armadillo a08c78 7a6654;Pink fairy armadillo f2b8b0 f8f0e8;Pangolin 8a6844 6a4c30 thicktail;Giant anteater 6a5a4c 26221f patches bushy snout
Tapir|quad|g|0.8|round snout wide|Malayan tapir 1e1e22 e8e8e6 patches;Brazilian tapir 6a5240 8a705a
Seal|flop|bs|0.7||Harbor seal 8a8c90 4a4c50 spots;Elephant seal 7a6454 94806e trunk wide;Harp seal d8dcde 2a2c30 patches;Sea lion 6a4830 8a6446;Walrus 9a6a50 b88a70 tusk wide;Fur seal 4a3a30 66523f;Leopard seal 7a8490 c8d0d4 spots;Hawaiian monk seal 8a8478 c8c0b0;Ringed seal 5a5c60 c0c0bc spots;Weddell seal 5a5a5c d8d8d4 spots;Ribbon seal 26221f f8f8f4 patches;Steller sea lion b88a54 d8b080 wide;Manatee 8a8e90 a8acae trunk wide;Dugong a08c78 c0ac98 trunk wide
Crocodile|flop|bg|0.9|jaws longtail|Nile crocodile 6a6a40 4a4a2c stripes;American alligator 3a4030 565c46;Saltwater crocodile 7a7a54 4e4e34 patches;Gharial 7c7a58 9a9874;Caiman 4c5236 2e3220 stripes;Dwarf crocodile 3a342a 5a5040 small;Black caiman 24241e 3e3c30 huge;Freshwater crocodile 8a7a54 5e5236 stripes;Mugger crocodile 6a6450 4a4638 wide;Chinese alligator 4a4a34 c8b860 small stripes
Lizard|flop|gd|0.35|longtail jaws|Green iguana 5cae3c 3a7a28 stripes;Komodo dragon 5e5a4c 7a7464 wide;Bearded dragon d8a860 a87840 stripes;Leopard gecko f2c84a 3a2a1c spots;Chameleon 3cb86a f0d03c stripes;Gila monster 26201e f08a5a patches;Blue-tongued skink a88a60 3a2e24 stripes;Collared lizard 38a8a0 f0d870 spots;Veiled chameleon 60b840 f0c040 stripes;Panther chameleon 28b8b0 e84838 stripes;Jackson's chameleon 58a838 8ac850 bighorn;Crested gecko c87840 f0d8a8 back;Tokay gecko 7898b8 f07038 spots;Day gecko 38d048 e83828 spots;Marine iguana 3a3a38 7a4a40 spiny wide;Rhinoceros iguana 7a7468 5a564c wide;Frilled lizard b88848 f0a050 bigmane;Thorny devil d8a048 8a4820 spiny patches;Green anole 50c838 f06080;Fence lizard 7a6a58 3a90d8 belly;Water monitor 4a4a3c d8c860 spots huge;Basilisk 38b058 80e0a0 crest;Tuatara 7a7a58 a8a888 spiny
Snake|snake|gd|0.4||Ball python 4a3422 c89a5c spots;Corn snake e07a30 a83a1c patches;King cobra 6a6238 d8c878 hood;Green tree python 48b838 f0f0d0 spots;Rattlesnake b89868 5a4430 patches;Coral snake d83028 18181c stripes;Garter snake 2e3a2a e8d85a back;Anaconda 5a6232 26281a spots wide;Black mamba 4a4a4a 6a6a66;Boa constrictor a87c54 4a2c1c patches wide;Reticulated python b09448 2a2218 patches wide;Burmese python d8b878 6a4424 patches wide;Milk snake d83828 f8f0e0 stripes;King snake 1a1a1c f8f4e0 stripes;Copperhead c87c50 8a4a2c stripes;Cottonmouth 3a3a30 5a5444 wide;Gaboon viper c8a47c 6a4a5c patches wide;Emerald tree boa 28b048 f8f8f0 stripes;Indian cobra 8a6a40 e8d8a8 hood;Sidewinder d8bc8c a88858 spots;Hognose snake c8a878 6a4c34 patches;Green vine snake 68d838 a8f070;Rainbow boa a84c28 402038 spots;Sea krait 90b0c8 1c2028 stripes;Blue coral snake 2030a0 f04030 head
Chicken|bird|gt|0.4|comb tail|White leghorn f6f4ee ffffff;Rhode Island red 8a3420 2a2224;Plymouth rock c8c8c8 2a2a2e stripes;Rooster c8642a 1c4a3a bigtail;Silkie f8f6f0 e8e4da fluffy;Buff Orpington e0a452 f0bc72
Turkey|bird|g|0.6|comb bigtail|Wild turkey 5a3a26 b8804a;White turkey f4f2ec e4e0d6;Peacock 1a58b8 1f9a68 crest;White peacock f8f8f6 ffffff crest;Pheasant b86a2c 1c5a40
Ostrich|bird|gd|1|longneck longlegs|Common ostrich 26221f f0eae2;Emu 5a4838 7a6450;Greater rhea 8c8478 d8d2c6;Southern cassowary 1e1e24 2c7ad8 crest
Penguin|bird|sb|0.6|upright|Emperor penguin 1e2430 f8c848 belly;King penguin 38424e f89a28 belly;Adelie penguin 16181e ffffff belly;Rockhopper penguin 22262e f8e050 belly crest;Gentoo penguin 202428 f06a30 belly;Little blue penguin 3a6a9a e8f0f8 belly;Macaroni penguin 1a1c22 f8b820 belly crest;Chinstrap penguin 1a1c20 f8f8f8 belly;African penguin 202226 f4e8e8 belly;Humboldt penguin 2a2a30 f4d8d0 belly;Magellanic penguin 26282e f0f0f0 belly;Galapagos penguin 34343a e8e0d8 belly;Royal penguin 22242a f8e8a0 belly crest;Yellow-eyed penguin 4a5464 f8f090 belly
Flamingo|bird|bd|0.7|longneck longlegs|American flamingo f0605a ff8a80;Greater flamingo f8c4c4 f07a8a;Grey heron 8a96a4 26282e;Great egret fafafa f8d040;Red-crowned crane f6f6f4 c82828 crest;White stork f4f4f2 1c1c20 tips;Shoebill 7a8894 a8b0b8 wide
Duck|bird|f|0.4||Mallard duck 8a7a6a 1c6a3c head;Pekin duck fafaf4 f8a020;Mandarin duck c86a28 6a2a8a head crest;Wood duck 6a3a28 1c5a4a head;Mute swan fcfcfa f08030 longneck;Black swan 1e1e22 d83030 longneck;Canada goose 8a7860 1a1a1e head longneck;Snow goose f8f8f6 e87a6a;Loon 1c1e24 f0f0f0 spots;Pelican f4f0e8 f0a840 bigbeak;Northern pintail 8a8a88 5a3a28 head tail;Green-winged teal 9a9a98 a84a28 head;Muscovy duck 1c241e d83030 patches;Common eider f4f4f0 1a1a1e belly;Harlequin duck 3a5078 b84a28 patches;Hooded merganser 1a1a1c f8f8f8 crest;Ruddy duck a84a24 4a90e0;Tufted duck 1c1c22 f4f4f4 belly crest;Barnacle goose 9aa0a8 16161a head;Egyptian goose c8a078 7a3a24 patches;Trumpeter swan fafafa 1a1a1c longneck;Brown pelican 7a6a5c d8b870 bigbeak;Great cormorant 1c2022 f0c050 longneck;Great crested grebe 8a6a50 d88040 crest;Coot 26282c fafafa
Gull|bird|ab|0.4||Herring gull f4f4f4 9aa4ae wings;Atlantic puffin 1c1e24 f07a28 belly;Albatross f8f8f6 2a2c30 wings;Arctic tern f0f2f4 1e1e22 head;Blue-footed booby 8a6a50 3aa8e8;Laughing gull f4f4f4 24262a head;Brown noddy 5a4a40 d8d4d0 head;Great frigatebird 18181c e02c2c belly;Gannet fafafa f0d890 head;Horned puffin f4f4f4 f0a020;Sandpiper b89a78 f4f0e8 belly longlegs;Oystercatcher 1a1a1c f4f4f4 belly longlegs;Common kingfisher 2090d0 f08030 belly bigbeak
Pigeon|bird|at|0.28||Rock dove 7a8494 3a8a6a head;White dove fafafa f0e8e8;Mourning dove b8a088 8a7460;Wood pigeon 8c92a0 e0a8a0 belly;Crowned pigeon 5888b8 a84a68 crest huge;Fantail pigeon fcfcfc f0f0f0 bigtail;Collared dove d8ccc0 3a3a3e;Pink pigeon f0b8b0 8a5a48 wings;Nicobar pigeon 288a78 c88a38 patches;Diamond dove a8b0b8 fafafa spots
Songbird|bird|agt|0.22||Northern cardinal d82a24 1e1a1a crest;Blue jay 3a78d8 f4f6f8 belly crest;American robin 5a5450 d8622a belly;American goldfinch f8d828 1e1e20 wings;House sparrow 8a6444 d8c8b0 belly;Eastern bluebird 3068c8 d87a40 belly;Black-capped chickadee d8d4cc 1e1e22 head;Barn swallow 28407a d89058 belly;Hummingbird 2ca858 d83058 belly tiny;Baltimore oriole f08820 1c1c20 head;Woodpecker f0f0ee d82828 crest;Kingfisher 1e88c8 f08a38 belly bigbeak;European robin 8a7050 f06a28 belly;Blue tit 4888d0 f8e850 belly;Great tit 1c2420 f0e040 belly;Chaffinch 7a8aa0 d88a70 belly;Bullfinch 3a3e48 e85a50 belly;Common starling 24283a 8a7ac0 spots;Blackbird 16161a f09a20;Song thrush 8a6a48 f0e4c8 spots;Nightingale 9a6a40 d8c0a0 belly;Eurasian wren 8a5a34 c89a68 stripes tiny;Canary fae840 f8f4a0;Zebra finch a8a8a8 f07028 tips tiny;Gouldian finch 48b848 8a38b8 belly tiny;Cedar waxwing b08a68 f0d850 crest;Red-winged blackbird 18181c e83020 wings;Painted bunting e83a30 2848d0 head;Indigo bunting 2850d0 1c2a70 wings;Scarlet tanager e02820 18181c wings;Cuckoo 7a848c f0f0ec belly tail;Hoopoe e0a070 1e1c1c stripes crest;European bee-eater 28a0b0 f0c830 belly;Lilac-breasted roller 48b8d8 c888d0 belly;Common swift 2c2826 4a4440 wings;Superb fairywren 2868e0 14182a tiny tail;Bird of paradise 8a4420 f8d840 bigtail;Superb lyrebird 7a5a40 c8a888 bigtail
Crow|bird|agst|0.34||American crow 1a1a1e 2a2a30;Raven 141418 2c2c38 wide;Magpie 1a1c22 f4f4f4 belly;Hooded crow 9a9c9e 1c1c20 head;Jackdaw 24262c 8a8e96 head;Rook 1a1a22 c8c0b0;Clark's nutcracker b0b4b8 1c1c20 wings;Azure-winged magpie d8d0cc 58a0e0 wings;Eurasian jay d8a890 3888e0 wings
Parrot|bird|ag|0.36|tail|Scarlet macaw e02c24 2858d8 wings;Blue-and-yellow macaw 2478e0 f8c820 belly;African grey parrot 9498a0 d82c2c;Sulphur-crested cockatoo fafaf6 f8e030 crest;Budgie 58d048 f8e848 head tiny;Lovebird 48c058 f0703c head tiny;Cockatiel a0a4aa f8e060 crest;Toucan 1a1a1e f8a020 bigbeak;Hyacinth macaw 2038c0 f8d828;Green-winged macaw d82420 28a048 wings;Military macaw 48a838 e03030 head;Eclectus parrot 28b050 e84030 wings;Galah 9aa0a8 f07898 belly;Rainbow lorikeet 38b048 2848d0 head;Kea 6a7a40 e07828 wings;Kakapo 7aa83c c8c050 spots wide;Sun conure f8b820 40b050 wings;Quaker parrot 60b050 c0c4c4 belly;Amazon parrot 40a840 f8d830 head;Palm cockatoo 24262c d83838 crest;Keel-billed toucan 18181c 90d838 bigbeak;Toco toucan 16161a f88818 bigbeak
Eagle|bird|agsd|0.6|wide|Bald eagle 4a3222 fafafa head;Golden eagle 6a4424 b8843c head;Harpy eagle 4a4e58 e8e8ea belly crest;Red-tailed hawk 7a5238 e8d8c0 belly;Peregrine falcon 4a5668 ece8e0 belly;Osprey 5a4434 f6f4f0 belly;Turkey vulture 2a2422 d83c3c head;Andean condor 1c1c20 f0f0f0 wings wide;White-tailed eagle 7a6248 f4f0e4 tips wide;Steller's sea eagle 241c18 fafafa wings;Philippine eagle 7a5234 f0e4d0 belly crest;Red kite a84a24 2a201c wings;Cooper's hawk 6a7480 d89070 stripes;American kestrel b8602c 5a7a9a wings small;Gyrfalcon e8ecee 5a6068 spots;King vulture f0e8d8 f07020 head;Secretary bird a8aeb4 1c1c20 wings longlegs crest;Griffon vulture a08058 f0e8dc head wide;Bearded vulture d88a48 3a3634 wings
Owl|bird|agst|0.42|upright eyes|Barn owl d8a860 faf4ea belly;Snowy owl fafafa 8a8a8e spots;Great horned owl 7a5a3c d8c0a0 belly crest;Barred owl 8c7a68 ece4d8 stripes;Burrowing owl a07c54 ece0cc spots;Tawny owl 8c5c34 c8a070 spots;Great grey owl 8a8a88 d0d0cc stripes;Elf owl a08870 e0d4c0 spots tiny;Eurasian eagle-owl b07c40 3a2a1c spots crest;Long-eared owl a07040 4a3624 stripes crest;Short-eared owl c8a468 5a4228 spots;Screech owl 8a8078 5a524c stripes crest tiny;Snowy white owl fcfcfc f0f0f0;Spectacled owl 3a2820 f0d8a0 belly;Little owl 7a6450 f0e8d8 spots tiny;Boreal owl 6a5a4c f0ece4 spots tiny
Bat|bird|a|0.24|pointedears|Little brown bat 5a3e2a 3a2a20 wings;Fruit bat a8622c 1e1a1a wings;Vampire bat 4a3a36 2a2020 wings;White bat f4f0e8 f0c840 wings;Flying fox 3a2a24 d88a38 wings huge;Hoary bat 8a7a6c d8d0c8 wings;Red bat c8602c e09858 wings;Horseshoe bat a08470 6a5444 wings;Spotted bat 26242a fafafa spots;Pipistrelle 6a4a34 2a2220 wings;Mexican free-tailed bat 6a5a50 4a3e38 wings
Shark|fish|w|1.3|shark|Great white shark 6a7682 f4f6f6 belly;Sand shark b09a78 e8dcc4 belly;Sand tiger shark a8926e 6a563c spots;Blacktip reef shark a89a86 1a1a1e tips;Whitetip reef shark 7c7c7e fafafa tips;Oceanic whitetip shark 8a7a62 fafafa tips;Tiger shark 7a8478 3a423c stripes;Bull shark 8a9096 eceeee belly wide;Hammerhead shark 86908c e8ecea belly hammer;Whale shark 4a5e74 e8f0f4 spots huge;Nurse shark 9a7450 c8a884 belly;Lemon shark d8c06a f2e6b0 belly;Blue shark 2c5aa8 eef4f8 belly;Shortfin mako shark 2a4c80 f0f4f6 belly;Leopard shark c8c0ac 3a3630 spots;Zebra shark e8d49a 3a2c20 spots;Goblin shark e8b0ac f4d0c8 sword;Basking shark 5c5a54 8a8880 huge;Thresher shark 56627a e8ecf0 belly bigtail;Wobbegong a8843c 4a3620 patches wide;Port Jackson shark b0a48c 4c4034 stripes;Greenland shark 5a5850 74726a;Epaulette shark d8bc8c 1e1a18 spots;Bonnethead shark a0a89a eef0ea belly hammer small;Megamouth shark 4a5058 d8d8d8 belly huge;Porbeagle 4a5a68 f4f4f4 belly;Silky shark 6a7078 e8e8e8 belly;Dusky shark 7a7e84 f0f0ec belly;Caribbean reef shark 8a8e84 f4f0e4 belly;Grey reef shark 8c949c 26282c tips;Blacktip shark 98a0a4 222226 tips;Spinner shark 90989c 2a2a2e tips;Silvertip shark 5a6670 fafafa tips;Galapagos shark 848880 e8e8e0 belly;Great hammerhead 78807c eceee8 belly hammer huge;Scalloped hammerhead 988c78 f0ece4 belly hammer;Smooth hammerhead 6a7064 e8e8e0 belly hammer;Winghead shark a09c90 f0ece8 hammer;Sandbar shark a89c8c f0ece4 belly;Milk shark b8b0a8 f4f4f0 small;Swell shark a07850 e8d8b8 patches;Horn shark b09468 3a3024 spots;Bamboo shark c8b090 5a4434 stripes small;Carpet shark a88058 f0e0c0 spots wide;Angel shark b8a080 6a5840 spots wide;Sawshark b89c78 f0e8d8 sword;Cookiecutter shark 5a4838 90e0b0 belly small;Lantern shark 2a2430 50d0f0 belly small;Frilled shark 5a4440 7a5e58 eel;Sixgill shark 5e5a50 8ae0d0 belly;Sevengill shark 9a948a 2e2a28 spots;Spiny dogfish 7c8488 f4f4f4 spots small;Catshark c8a478 5a3e28 spots small;Pacific sleeper shark 4a4a4a 62625e wide
Ray|ray|w|0.9||Giant manta ray 1e222a f4f4f4 belly huge;Spotted eagle ray 2a3444 fafafa spots;Southern stingray 7a6c54 d8d0c0;Blue-spotted ray c8a050 2a80f0 spots;Electric ray a86c44 6a4028 spots;Cownose ray a08860 f4f0e4 belly;Round stingray b09870 6a5838 spots;Thornback ray a88a5c 4a3a24 spots;Marbled ray 9a9a94 26262a spots;Reef manta ray 26282e f0f0f0 belly huge;Guitarfish b8a078 f0e4cc spots;Sawfish 8a8468 e8e4d0 belly huge
Whale|fish|w|2.6|whale|Blue whale 4a7aa0 86a8c0 belly huge;Humpback whale 26303c e8ecee belly;Sperm whale 4a4a4e 66666a wide;Beluga whale f6f8f8 e4eaec;Narwhal a8b0b4 3a4044 spots sword;Orca 121418 fafafa belly;Grey whale 7a8288 d8dcdc spots;Minke whale 2c343c f0f2f2 belly;Fin whale 4a545c e8ecec belly huge;Sei whale 4a5a6a c8d0d4 spots;Bryde's whale 5a6468 d8d8d4 belly;Bowhead whale 1c1e22 f0f0f0 belly wide;Right whale 26282c c8c0b0 spots wide;Pygmy sperm whale 5a6070 d8c8c8 belly small;Pilot whale 1e2024 34383e;Cuvier's beaked whale a08a78 e8e0d4 head;False killer whale 26282e 3a3e46
Dolphin|fish|w|0.9|whale|Bottlenose dolphin 7c8c9c d8e0e6 belly;Common dolphin 3a4650 e8c878 belly;Spinner dolphin 4a5a6a c8d0d8 belly;Pink river dolphin f0a0a8 f8c8cc;Harbor porpoise 3e464e d8dcde belly;Dusky dolphin 3a4450 f4f4f4 belly;Risso's dolphin 9aa4ac f0f4f6 spots;Hourglass dolphin 16181c fafafa patches;Commerson's dolphin fafafa 1a1a1c tips;Atlantic spotted dolphin 5a6874 e8ecec spots;Striped dolphin 4a6484 e8f0f4 belly;Irrawaddy dolphin 8a98a8 b0bcc8;Vaquita 8a9094 2a2c30 small tips
Reef fish|fish|w|0.3||Clownfish f47a20 fafafa stripes;Blue tang 1c50e0 f8d820 tips;Yellow tang fae020 fff080;Moorish idol f8e860 16161a stripes;Parrotfish 28b8a8 f070a0 patches;Emperor angelfish 1c3c90 f8d030 stripes;Queen angelfish 2898c8 f8d428 tips;Lionfish c84030 f4e8dc stripes spiny;Mandarinfish 1c60d8 f07828 stripes;Royal gramma 8a30b8 f8c828 patches;Butterflyfish fcf4d0 f8c820 stripes;Pufferfish e8c860 6a5428 spots round;Triggerfish 3a4a5c f8f0e0 spots;Seahorse f0b840 c87c20 upright;Moray eel 6a7a34 3a4420 spots eel;Tomato clownfish e84828 fafafa stripes;Powder blue tang 58a8f0 f8e030 tips;Copperband butterflyfish f8f4e8 f0a020 stripes;French angelfish 24262e f8d838 spots;Flame angelfish f05020 1a1a20 stripes;Cleaner wrasse 30a0e8 101418 back small;Humphead wrasse 28a8a0 80d8c0 huge wide;Boxfish f8d820 1c1c1c spots round;Porcupinefish d8b878 5a4430 spiny round;Garden eel f0e8d8 3a3430 spots eel;Ribbon eel 2058f0 f8e020 eel back;Leafy seadragon a8b838 d87830 upright;Pygmy seahorse f088a8 f8d0d8 upright small;Banggai cardinalfish e0e4e8 1a1a1e stripes;Frogfish e87028 f8c060 round;Stonefish 7a6450 a85a48 patches round;Grouper 8a6a4c c8b090 spots huge wide;Sergeant major f0e868 26282c stripes;Trumpetfish e8c038 a87c30 eel;Squirrelfish e84038 f8c0b0 stripes;Neon tetra 28a8f8 e83038 belly small;Guppy 58b0d0 f07030 tips bigtail small;Discus f08848 48b0d8 stripes round;Oscar 2a2824 f07028 patches
Food fish|fish|w|0.55||Atlantic salmon 8a96a0 f0a088 belly;Rainbow trout 8a9a70 e8788c belly;Bluefin tuna 24406a dce4ea belly wide;Atlantic cod 8c8458 ece6cc belly;Swordfish 3a4a6a d0d8e0 belly sword;Mahi-mahi 28a850 f8d830 belly;Red snapper d84038 f4b0a4 belly;Halibut 6a5e48 e8e2d4 belly wide;Barracuda a8b4bc 3a444c stripes;Catfish 5a5a54 b8b4a4 belly;Largemouth bass 5a7238 d8dcb8 belly;Koi f8f4ec e8502c patches;Goldfish f88a20 fcb850;Betta fish 3a28b8 e02858 tips bigtail;Piranha 5a6068 d83a30 belly;Sardine 5a88b0 e8f0f4 belly small;Anchovy 6a9aa0 e0ecf0 belly small;Atlantic herring 4a78a0 e4ecf0 belly;Mackerel 2888a0 1c3040 stripes;Haddock 7a7a80 d8d8dc belly;Walleye 9a9440 f0ecc8 belly;Northern pike 5a7a34 d8d088 spots;Striped bass 8a9a98 2a3434 stripes;Sturgeon 6a6a60 d0ccc0 belly huge;Brown trout b08040 2a1c14 spots;Bluegill 4a7a7a f0903c belly;Yellow perch d8c848 3a5a2c stripes;Common carp a8853c e0c888 belly wide;Tilapia 9a9c98 5a6060 stripes;Giant trevally a8b8c4 5a6874 wide;Flying fish 2860b0 e0ecf8 belly;Blue marlin 1c48a0 d8e8f4 belly sword huge;Sailfish 2858b8 80a8e0 sword;Coelacanth 3a5070 d8e0e8 spots wide;Anglerfish 4a2e28 f8e070 round;Ocean sunfish a0a8ac d8dce0 round huge;Gar 7a8250 d0d0a0 spots eel;Electric eel 4a4a40 e88848 eel belly;Beluga sturgeon 8a9498 f0f4f4 belly huge
Barreleye|fish|w|0.6|dome|Barreleye 3a3230 5a4a44;Brownsnout spookfish 6a4a34 a88a68 small;Glasshead barreleye 8a7a78 c8b8b0;Mirrorbelly barreleye 2a2c3a a8b8c8 belly;Javelin spookfish 58504a 8a8078 long small
Crab|crab|bw|0.3||Blue crab 3a6ab8 e06a40 tips;Red king crab b82c24 d85a48 legs;Hermit crab d88c58 8a6a50 shell;Fiddler crab 7a5a88 f0a040 tips;Ghost crab ecdcb8 f8f0dc;Horseshoe crab 6a5434 4a3a24 shell wide;American lobster a02c20 c84c34 long;Blue lobster 1c50b8 3a78e0 long;Dungeness crab c87848 f0c898 wide;Snow crab d88848 f0d0a0 legs;Coconut crab 3a4a78 b85a40 huge;Spider crab d86838 f0b080 legs huge;Fiddler blue crab 3048b8 f0f0f0 tips;Sally Lightfoot crab e83820 48a8d8 tips;Decorator crab 7a7048 b84a68 spiny;Crayfish 8a3a24 c87050 long;Red crayfish c82018 e85038 long;Spiny lobster b85a28 f0d070 long spots huge;Tiger prawn a8a098 4a3a38 long stripes small;Pink shrimp f8a898 fcd0c4 long small;Cleaner shrimp e83028 fafafa long back small;Peacock mantis shrimp 30a868 f04828 long patches
Monkey|primate|gt|0.5|round thintail|Capuchin monkey 5a4030 ecd8b8 tips;Spider monkey 3a2a22 5a4234 legs;Howler monkey 6a3018 8a4020 snout;Squirrel monkey c8a040 f4ecd8 patches;Golden lion tamarin e88a24 f2a440 mane;Emperor tamarin 5a5450 f8f8f4 tusk;Cotton-top tamarin a08058 fafaf4 mane;Pygmy marmoset a88850 d8c08a fluffy small;Common marmoset 8a7c6a f4f0e4 longears small;Proboscis monkey c07038 b0a898 trunk;Vervet monkey 9a9470 26221f tips;Rhesus macaque a8885c d8a08a patches;Japanese macaque b0a08c d86a5a fluffy;Barbary macaque b08a54 e0c08a fluffy;Olive baboon 7c7048 4a4038 snout;Hamadryas baboon a8a8a4 e08a80 bigmane snout;Mandrill 5a5a44 3a78c8 snout tips;Gelada 6a4428 d84a44 bigmane;Colobus monkey 1c1c20 f8f8f6 patches fluffy;Proboscis langur a05a34 e8c8a0;Golden snub-nosed monkey e89a34 6ab0d8 fluffy;Red-shanked douc 8a8e94 a83020 tips;Patas monkey c86a30 f4f0e8 legs tips;Night monkey 7a7064 d8a860 bigears;Titi monkey 9a4a2a 5a4a40 fluffy;Uakari b08040 e02c24 tips
Ape|primate|g|0.8|round wide|Chimpanzee 26221f c89a78 tips;Bonobo 1c1a1a a86a5c tips;Western gorilla 2a2a2e 6a6a70 back;Mountain gorilla 1c1e22 9a9ca0 back fluffy;Bornean orangutan a84e20 5a3a2a fluffy;Sumatran orangutan d07028 8a5a40 fluffy;White-handed gibbon c8a878 fafafa tips legs;Siamang 1a1a1c 6a5a58 legs
Lemur|quad|g|0.4|pointed bushy|Ring-tailed lemur 9a9a9e 1e1e22 tips;Red ruffed lemur a83c18 1c1a1a tips fluffy;Black-and-white ruffed lemur f4f4f0 1a1a1e patches fluffy;Aye-aye 2a2624 b0a8a0 bigears;Sifaka f8f6f0 5a3a28 patches legs;Mouse lemur b08050 f4e8d0 bigears small;Slow loris a88a68 5a4030 slow round;Bushbaby 9a8c80 e8d8c0 bigears
Octopus|tentacle|w|0.6||Giant Pacific octopus b84a34 d88468 huge;Blue-ringed octopus e8c860 1c80f8 spots small;Common octopus a87858 c89c7c;Mimic octopus f0e8dc 5a3a2a stripes;Coconut octopus 7a4a34 b8d0e0;Dumbo octopus f0a878 f8c8a4 small;Day octopus 9a6a48 e8dcc8 spots;Wunderpus c86a34 fafafa spots
Squid|tentacle|w|0.7|long|Giant squid c83c38 e87468 huge;Colossal squid 9a2c34 d86a60 huge;Humboldt squid b82830 e85a4a;Common squid e8b8a8 c87868 spots small;Bigfin reef squid a8c8b8 70a0a8;Vampire squid 5a1420 902838;Glass squid c8e4ec f0f8fc small;Firefly squid 7090c8 50e0f8 spots small;Bobtail squid d8a070 8a4830 spots small;Common cuttlefish 9a7a5c e0ccb0 stripes;Flamboyant cuttlefish 8a2860 f8d030 patches small
Nautilus|tentacle|w|0.45|shell|Chambered nautilus f4e4cc b8502c;Fuzzy nautilus e8d0a8 8a4a2c
Jellyfish|tentacle|w|0.5|jelly|Moon jellyfish c8dcf4 e8c8f0;Lion's mane jellyfish d8743a f0b070 huge;Box jellyfish a8d8f0 d0ecfa;Sea nettle e8a040 b85a28;Crystal jellyfish a0f0e8 d0fff8;Cannonball jellyfish f0ece4 8a4a3c;Portuguese man o' war 5a70e0 c060d0;Upside-down jellyfish 9ab890 d8e0b0 spots;Purple-striped jellyfish f0e4f4 7a3a9a stripes;Fried egg jellyfish f8e8b0 f0a020
Turtle|flop|gb|0.4|shell|Box turtle 6a5a2c d8a838;Painted turtle 2e4434 d84a34;Snapping turtle 4e4a34 6a6446;Red-eared slider 4a7a38 2e5a2c;Softshell turtle 9a9068 7a7450;Desert tortoise a88c58 7c6438;Galapagos tortoise 7a7260 5a5444 wide huge;Aldabra tortoise 5e5a54 4a4640 wide huge;Leopard tortoise d8c088 4a3a28;Sulcata tortoise c0a070 a07c48 wide
Sea turtle|flop|w|0.8|shell|Green sea turtle 7a9a5a 4a6a38;Loggerhead turtle c89a58 8a4a28;Leatherback turtle 2a3440 1c2430 huge;Hawksbill turtle d8b060 7a4a1c;Olive ridley turtle 8a9a70 6a7250
Frog|flop|gb|0.2|hop eyes|Red-eyed tree frog 4cc83c e8402c tips;American bullfrog 5a7a34 c8c878;Leopard frog 6a9a40 2a3a1c spots;Glass frog a8e890 e0f8d0;Goliath frog 5a6a38 c8b860 huge wide;Tomato frog e04820 f07a38 wide;White's tree frog 58c0a0 90e0c0 wide;Wood frog 9a6a44 2a1e16;Pacman frog 7ab848 8a4a28 patches wide;Spring peeper b08a5c 7a5a38;African clawed frog 7a7a5c c8c8a4
Poison dart frog|flop|g|0.16|hop eyes|Blue poison dart frog 2a5ce0 16162a spots;Golden poison frog f8c820 f0b010;Strawberry poison frog e03428 2848b8 tips;Green-and-black dart frog 30c880 141a16 patches;Yellow-banded dart frog f8d820 16161a stripes
Toad|flop|g|0.22|hop eyes wide|Common toad 86704e 5e4e36 spots;Cane toad a08050 6a5434 spots huge warts;Fire-bellied toad 4ab850 1a1a1a spots;American toad 9a7050 c89a70 spots;Spadefoot toad a8a070 6a6244 patches
Salamander|flop|gb|0.22|longtail|Fire salamander 1a1a1e f8d020 spots;Tiger salamander 2a2a22 d8c040 stripes;Red salamander e04828 401810 spots;Eastern newt e86a28 c02818 spots;Great crested newt 2a2824 f08020 belly
Axolotl|flop|w|0.35|longtail|Pink axolotl f6b4c0 e86a8a tips;Wild axolotl 5a5844 3a3a2c spots;Golden axolotl f8d880 f0a8a0 tips;Black axolotl 26262c 4a3a50 tips
Spider|crab|gd|0.22|spider|Mexican red-knee tarantula 2a2020 e8682a tips;Goliath birdeater 5a3a28 7a5238 huge;Black widow 121214 d82020 belly;Brown recluse a8784c 7a5030;Jumping spider 4a4a50 40c8a0 tips;Peacock spider 2888e0 f05028 stripes small;Garden orb-weaver f0d030 1c1c1e stripes;Wolf spider 7a6a5a 3a3028 stripes;Huntsman spider a08a6c 6a583e wide;Crab spider f8f0a0 f0a0b8;Daddy longlegs b09a78 8a7450 small;Cobalt blue tarantula 2848d8 1a2a78 tips;Trapdoor spider 3a2a20 5a4030
Scorpion|crab|d|0.26|sting|Emperor scorpion 1c1e24 2e323c huge;Desert hairy scorpion d8b060 a87c34;Deathstalker f0d070 b8903c;Bark scorpion c89a5c 8a6434 small
Butterfly|bug|ag|0.55|butterfly|Monarch butterfly f08020 1a1614;Blue morpho 2888f0 16182a;Tiger swallowtail f8e040 1c1c20;Cabbage white fafaf0 3a3a3a;Painted lady e08848 4a3020;Peacock butterfly b83424 3858c0;Red admiral 2a1c18 f04820;Glasswing d8ecf0 8a4a28;Zebra longwing 1a1a1c f8f0a0;Common blue 6a8af0 f0f4fc;Orange tip fafaf4 f89020;Buckeye 9a6a40 f0a040;Queen Alexandra's birdwing 38b078 1c2420 huge;Brimstone e8f060 b8c840;Pink rose swallowtail f078a8 3a1a28;Emerald swallowtail 18a878 101c18;Ulysses butterfly 18a0f8 101018;Purple emperor 6a38c0 f4f0ff;Clouded yellow f8b820 3a2a10;Holly blue a8c8f8 5070c0;Scarlet Mormon 1c1a20 e02838;Malachite 88d860 2a2018;Paper kite f8f8f4 24242a;Cherry blossom butterfly fac8dc e8609a;Sunset butterfly f86038 f8d030;Cloudless sulphur f8f080 e8b030
Moth|bug|ag|0.2||Luna moth b0f0b0 e8c8d8;Atlas moth b8582c f0d0a0 huge;Death's-head hawkmoth 4a3a28 e8b030;Rosy maple moth f8a0c0 f8f070;Emperor moth a89080 3a2a30;Silk moth f8f4e8 d8c8a8;Cecropia moth 7a4a3c f0e0d0;Gypsy moth d8d0c0 7a6a58
Bee|bug|ag|0.13|bee|Honeybee e8a428 3a2a18 stripes;Bumblebee f8d020 1a1a1c stripes wide;Carpenter bee 1c1c22 f0c838;Orchid bee 20b888 2060c0;Leafcutter bee 5a4a3a d8c090 stripes;Mason bee 2a4a7a c88a48;Yellowjacket f8d818 101010 stripes;Paper wasp a84a20 f0c030 stripes;Hornet 6a3018 f0b030 stripes;Giant hornet f09018 3a2010 stripes huge
Fly|bug|ag|0.1|bee|House fly 3a3c42 8a2018;Hoverfly f0c030 2a2018 stripes;Fruit fly c89a50 d83020 small;Mosquito 6a625a c03028 small;Horse fly 5a5a4c 30b070;Crane fly a88a68 5a4a38;Firefly 3a2e24 e8f860
Dragonfly|bug|abg|0.22|long|Emperor dragonfly 3078e0 40b060;Common darter d83828 8a2a1c;Green darner 40b858 3878d0;Blue damselfly 48a8f8 18283a stripes;Banded demoiselle 1c4a9a 30b0a0;Globe skimmer e8b040 b86a28
Beetle|crab|g|0.16|bug round|Ladybug e02820 141416 spots head;Yellow ladybug f8c820 141416 spots head;Stag beetle 3a1e14 6a3420 jaws;Hercules beetle b8a040 16161a bighorn huge;Rhinoceros beetle 4a2418 2a1610 bighorn;Goliath beetle f4f0e4 3a2018 patches huge;Scarab beetle 1c4a5c 30a088;Japanese beetle 30a050 b8602c back;Jewel beetle 20d078 e04870 stripes;Dung beetle 1a1a1e 34343c;Colorado potato beetle f0c040 1c1a18 stripes;Bombardier beetle d86828 24385a head;Weevil 6a5a44 a08a68 jaws;Tiger beetle 28b868 f4f0c0 spots;Click beetle 4a3a2c 7a6244 long;Water beetle 2a3424 c8b050 belly
Ant|crab|gd|0.1|bug|Black garden ant 1c1a1c 3a363a long;Fire ant b83c18 5a1c10 long;Leafcutter ant a85a28 48b838 long back;Army ant 5a2a1c 8a4a2c long jaws;Bullet ant 2a1a16 4a2c22 long huge;Carpenter ant 201c1c 7a3018 long;Honeypot ant e8a030 6a3a1c long;Termite f0e0c0 c88a40 long
Grasshopper|crab|gd|0.18|bug hop long|Green grasshopper 68b838 a8d868;Desert locust d8b050 6a5030 spots;Field cricket 2a2220 4a3a30;Katydid 50c040 80e060;Mole cricket 7a5838 5a4028;Lubber grasshopper f0b030 1c1c1c stripes
Mantis|crab|g|0.26|bug long|Green mantis 60c040 90e068;Orchid mantis f8d0e0 f090b8 patches;Ghost mantis 7a6248 4a3a2c;Stick insect 8a6a44 a88a5c legs;Leaf insect 58b838 8a9a30 wide;Spiny flower mantis f0f0d8 48a858 patches
True bug|crab|g|0.14|bug|Stink bug 7a9a40 5a4a30;Shield bug 40a048 d85838 back;Assassin bug d84820 1c1c1e stripes;Aphid a0d868 70a840 round small;Cicada 3a5a34 d8d8a0 round;Leafhopper 30b0c8 f06030 stripes;Milkweed bug f06820 1a1a1c patches;Treehopper 50b040 d8d040 bighorn small;Water strider 4a4438 8a8068 small;Earwig 6a3a20 c89050 long jaws;Cockroach 7a3c1c c08040 wide;Silverfish b0b8c0 8a949c long;Bed bug 8a3420 5a1c14 round small;Pill bug 5a6068 7a828a stripes round
Prehistoric crawler|worm|g|0.7|legs head|Arthropleura 6a3a24 c88a48 stripes huge;Euphoberia 4a4a3a a8a070 stripes
Caterpillar|worm|g|0.2||Monarch caterpillar f8e840 1a1a1c stripes;Woolly bear a8481c 1c1614 stripes;Cabbage caterpillar 78c848 f0e060 back;Tomato hornworm 60b838 f0f4e0 spots;Swallowtail caterpillar 88d848 1c1c1c stripes;Earthworm d08078 a85a54;Millipede 3a2220 d89040 legs;Giant centipede b84020 f0b030 legs head;Garden centipede c08040 e0b070 legs
Snail|worm|gt|0.2|slow|Garden snail c8a880 8a5a30 shell;Giant African snail 8a6a50 b07838 shell huge;Roman snail d8c8a8 c89a5c shell;Banded snail e8d8b0 f0d040 shell;Banana slug f0d830 8a7a20;Leopard slug a89a88 3a3028 spots;Black slug 1e1c1e 3a3638
Sea slug|worm|w|0.25|slow|Blue dragon 2868e0 d8e8f8 legs;Spanish dancer e83038 f8a0a0;Leaf sheep 58c848 f0a8c0 legs;Chromodoris nudibranch 2850d8 f8c820 back;Sea bunny f8f8f4 1a1a1c spots;Queen conch f0c8a8 f08a90 shell;Sea cucumber 7a4a34 a86a4a spots
Starfish|starfish|bw|0.3||Common starfish f08030 f8b070;Blue starfish 2860e0 5a90f8;Crown-of-thorns 8a3a5a e85a40 spiny;Chocolate chip starfish e8c890 4a2a1c spots;Sunflower star c050a0 f090c0;Brittle star 8a5a40 d8b088;Cushion star d84830 f8c050 spots
Sea urchin|urchin|w|0.25||Purple sea urchin 6a2a8a a050c0;Red sea urchin b82834 e05050;Pencil urchin c87848 e8b890;Diadema urchin 16161c 38384a;Sand dollar d8c8b0 b8a488
Dinosaur: big hunters|theropod|gd|2.1||Tyrannosaurus rex 6a5a3a 3e3420 stripes tinyarms huge;Allosaurus 8a6a3c 4a341c stripes;Spinosaurus 7a5a44 c84a30 sail long;Giganotosaurus 5a5e48 34382a stripes;Carnotaurus a8442c 5a2418 horns tinyarms;Ceratosaurus 8a7a40 c84828 nosehorn;Baryonyx 4a7a78 c8d0a8 belly long;Carcharodontosaurus b08a50 5a4020 patches;Dilophosaurus 5a8a4a e84830 crest;Megalosaurus 6a7044 a8a078 belly;Albertosaurus 5a6a5a 2e3a30 stripes tinyarms;Acrocanthosaurus 9a5a34 4a2818 sail;Cryolophosaurus 3a6a80 e07030 crest;Suchomimus 7a7a50 b86a3c sail long;Yutyrannus d8d0c0 8a7a68 fluffy tinyarms;Majungasaurus 9a7a58 5a3e28 spots tinyarms
Dinosaur: raptors|theropod|gd|0.8||Velociraptor c89a58 5a3a20 stripes feathers;Deinonychus 5a4a3a d8c090 belly feathers;Utahraptor 8a4a28 2a1c14 stripes feathers wide;Microraptor 1c2038 4868c8 feathers;Troodon 7a8a5a c8c890 belly;Compsognathus 6ab048 c8e090 belly small;Coelophysis 8a9a50 3e4a28 stripes long;Dromaeosaurus a86a3c 3a2418 spots feathers;Oviraptor 3a88a8 e88838 crest feathers;Gallimimus b89868 f0e4c8 belly long tinyhead;Ornithomimus 9a8aa0 e8e0e8 belly feathers tinyhead;Therizinosaurus 7a6448 c8b088 claws feathers huge;Sinosauropteryx c8682c f8f0e0 stripes feathers small;Struthiomimus a87848 e8d8b8 belly tinyhead
Dinosaur: long necks|quad|g|1.9|saur tallneck wide|Brachiosaurus 7a8468 b8b890 tips huge;Diplodocus 8a8a70 5a5a48 stripes long;Apatosaurus 7a8088 aab0b4 patches long;Argentinosaurus 8a7058 5c4838 patches huge;Brontosaurus 6a8a5a a8b888 spots;Camarasaurus b09060 6a5030 patches;Mamenchisaurus 9a6a48 e0c8a0 stripes long;Titanosaurus 74706a 9a968c huge;Amargasaurus 5a7a88 e09050 spiny;Plateosaurus 7aa04a c8d088 spots;Dreadnoughtus 5a5e60 7a8080 huge;Nigersaurus c8a068 7a5a38 spots snout
Dinosaur: horned|quad|g|1.25|saur wide frill|Triceratops 7a7a50 c87840 nosehorn bighorn huge;Styracosaurus 8a5a38 e0a040 nosehorn spiny;Protoceratops c8a870 8a6838 low;Pentaceratops 5a7a60 d85838 nosehorn bighorn;Torosaurus a8703c 5a88a0 nosehorn bighorn;Centrosaurus 6a8a98 e8c060 nosehorn;Chasmosaurus 9a4a30 f0b858 nosehorn horns;Pachyrhinosaurus 6a5a70 d878a0 snout;Psittacosaurus 8a9a48 4a5828 stripes low;Kosmoceratops 48885a f07838 nosehorn horns
Dinosaur: plated and armoured|quad|g|1.15|saur wide|Stegosaurus 6a8a48 e07830 plates huge;Kentrosaurus 9a7a48 4a3420 plates;Ankylosaurus 8a7850 5a4830 spiny club low huge;Euoplocephalus 7a6a5a b0a088 spiny club low;Huayangosaurus 4a8a78 e0c050 plates;Polacanthus 6a6a48 a89868 spiny low;Nodosaurus 7a5a40 c8a878 spiny low;Tuojiangosaurus a85a38 f0c878 plates;Sauropelta 5a6a50 c8c8a0 spiny low
Dinosaur: duck-billed and bone-headed|quad|g|1.25|saur snout|Parasaurolophus 5a9a70 e87838 crest;Edmontosaurus 9a7a50 5a4428 stripes;Hadrosaurus 7a8a60 b8c090 patches;Iguanodon 6a8a4a c0c880 stripes huge;Maiasaura c8986a 7a5030 spots;Corythosaurus 4a88a0 f0a848 crest;Lambeosaurus a86848 e8d068 crest;Ouranosaurus b87848 f0a050 sail;Pachycephalosaurus 7a5a48 e8c090 dome;Stygimoloch 8a4838 f0d090 dome spiny;Dryosaurus 7aa848 3e6028 stripes
Prehistoric flying reptile|bird|a|0.9|bigbeak ptero|Pteranodon c89868 e07038 crest wings;Quetzalcoatlus e0d8c0 8a4a34 crest huge longneck;Pterodactylus a8a080 6a5838;Dimorphodon 5a4a44 e85830 tail;Rhamphorhynchus 8a6a4a e0b050 tail;Tapejara 3a70a0 f0a030 crest;Nyctosaurus d8c8a8 5a88b8 crest wings;Tropeognathus 6a7a88 e8e0d0 wings
Prehistoric sea reptile|fish|w|1.6|reptile|Plesiosaurus 5a8088 c8d8d0 belly swan;Elasmosaurus 3a6a78 c8d0b8 belly swan huge;Mosasaurus 3a4a5c c8ccc8 belly huge jaws;Ichthyosaurus 4a5e74 d8e0e4 belly shark;Kronosaurus 4a5a48 b8bc98 belly jaws wide;Liopleurodon 26282e f0f0ec patches jaws wide;Ophthalmosaurus 5a5a70 c8c8d8 belly shark;Shonisaurus 6a5a68 d0c0c8 belly shark huge;Tylosaurus 5a6a50 c8d0a8 belly jaws;Archelon 5a6a4a 8a7a50 back wide;Nothosaurus 7a8a50 3a4a28 stripes swan small
Prehistoric fish|fish|w|1.2||Megalodon 5a6670 e8ecec belly shark huge;Dunkleosteus 6a4a3a a88a68 tips wide huge;Helicoprion 7a8a94 e0e4e4 belly shark;Stethacanthus 8a7a94 e0d8e0 belly shark;Xiphactinus 5a7a88 d8e4e4 belly huge;Leedsichthys 4a6a78 b8c8c8 belly huge;Orthacanthus 6a6248 b0a880 eel;Tiktaalik 6a7a44 b8b888 belly wide;Cephalaspis 9a7a50 5a4428 spots small;Bothriolepis 8a6a48 c8a878 tips small;Cladoselache 5a6a7c d8dce0 belly shark;Titanichthys 4a5058 9aa0a4 belly wide huge
Prehistoric sea creature|tentacle|w|0.6|shell|Ammonite e8c8a0 a85a34;Giant ammonite d8b898 7a4a3a huge;Orthoceras d8c8b0 8a6a54 long;Belemnite c87868 e8b0a0 long;Cameroceras e0d0b0 b0602c long huge
Trilobite|crab|w|0.25|bug wide|Common trilobite 6a5a48 3e342a stripes;Paradoxides 8a6a4a 4a3826 stripes huge;Walliserops 5a4a50 a88a78 stripes bighorn;Olenoides 7a7a5a 4a4a38 stripes;Anomalocaris e87848 a83c28 stripes long jaws huge;Opabinia 58a8a0 e0c878 stripes long;Hallucigenia c888a8 7a4868 spiny;Sea scorpion 8a7a4a 5a4e30 stripes long jaws huge
Prehistoric mammal|quad|gs|1.1|round|Smilodon c8985c 8a5a30 tusk spots;Steppe mammoth 4a3222 6a4a34 bigears trunk tusk fluffy huge;Columbian mammoth 7a5a44 9a7a60 bigears trunk tusk huge;Mastodon 5a4030 7a5a44 bigears trunk tusk wide;Deinotherium 8a8078 a89c90 bigears trunk wide huge;Woolly rhinoceros 6a4a30 8a6a4c nosehorn wide fluffy;Elasmotherium 7a5a40 a8886a nosehorn wide fluffy huge;Dire wolf 6a5a4c c0a888 pointed bushy patches;Cave bear 5a3e2a 7a5a3e wide fluffy huge;Cave lion d8b888 f0e0c0 wide;Giant ground sloth 8a5a34 b08858 fluffy wide slow huge thicktail;Glyptodon a08a68 6a5638 shell low wide;Paraceratherium 9a8a78 c0b4a4 neck wide huge;Irish elk 8a5a38 d8c0a0 bighorn antlers;Entelodont 7a5a44 4a3628 snout tusk mane;Andrewsarchus 5a4a38 3a2e22 snout stripes;Hyaenodon b08a5c 5a4228 stripes;Megacerops 7a6a5c a0907e nosehorn wide;Eohippus a8703c f0dcb8 spots small pointed;Diprotodon 8a7460 b09c84 wide low snout;Thylacine c89a5c 3a2a1c stripes tail pointed small;Thylacoleo a07a4c e0c89c;Procoptodon 9a7048 d8c0a0 hop thicktail huge;Gigantopithecus 5a3420 7a4c30 fluffy wide huge
Prehistoric reptile and amphibian|flop|gb|0.8|longtail|Dimetrodon 8a6a3c e06030 sail stripes;Edaphosaurus 6a8a50 f0b048 sail wide;Sarcosuchus 5a5e3c 3a3e28 stripes jaws huge;Deinosuchus 4a5038 2c3222 jaws huge wide;Postosuchus 8a5a38 4a2e1c stripes jaws;Eryops 5a6a44 2e3a26 spots wide;Diplocaulus 7a6a80 d8a8b8 spots;Megalania 6a5e48 a08c6a jaws huge;Lystrosaurus 9a7a5c c8a888 wide tusk;Gorgonops 7a4a34 c89068 tusk;Hylonomus 6a9a50 c8d890 small stripes;Koolasuchus 4a5a48 7a8a70 wide jaws;Meiolania 7a7048 5a5234 shell wide
Prehistoric bird|bird|g|0.8||Dodo 8a8c90 e8e0d0 tips wide bigbeak;Terror bird 7a4a2c e8c890 belly longlegs bigbeak huge;Giant moa 6a4a34 9a7a5c longneck longlegs huge;Elephant bird 4a4038 7a6a5c longneck longlegs huge wide;Archaeopteryx 2a4a68 e0a840 wings tail;Great auk 1c1e22 fafafa belly upright;Hesperornis 4a5a68 e8e8e0 belly longneck;Confuciusornis 5a7a9a e86848 tail;Passenger pigeon 6a88a8 e08868 belly small;Carolina parakeet 48b040 f8b830 head small;Gastornis 3a5a78 f0c060 longlegs bigbeak wide
Prehistoric bug|bug|a|0.4|long|Meganeura 6a4a8a c8b0e0 huge;Meganeuropsis 3a7a58 b8e0a8 huge;Protodonata 8a5a34 e0c080
Spotted lanternfly|bug|ag|0.34|lantern|Spotted lanternfly b8a898 d83028
Lanternfly nymph|crab|g|0.2|bug|Young lanternfly 1c1a1c fafafa spots;Red lanternfly nymph d83028 1c1a1c spots
Asian carp|fish|w|0.9||Silver carp b8c4cc f0f4f6 belly leaps;Bighead carp 6a7060 c8c8a8 patches wide leaps;Grass carp 8a8a50 d8d0a0 belly;Black carp 2c3034 5a6068 belly
Invasive fish|fish|w|0.6||Northern snakehead 6a5234 2e2214 patches long;Round goby 8a7a60 3a3024 spots small;Sea lamprey 5a5444 a89c78 eel belly;Nile perch 8a98a0 e8ecec belly huge;Walking catfish 4a4a4c 8a8a88 spots;Armored catfish 4a3a24 c8a868 stripes;Red lionfish c83828 f8f0e4 stripes bigtail;Mosquitofish a0a090 d0d0c0 small;Ruffe 8a8458 4a4830 spots small
Invasive flying insect|bug|ag|0.16|bee|Asian tiger mosquito 18181c fafafa stripes small;Yellow-legged hornet 2a1c14 f0b020 stripes;Africanized bee c88a28 2a1c10 stripes;Spotted-wing fruit fly c8823a d83020 small;Asian needle wasp 2a2a30 c8a030 stripes
Invasive beetle|crab|g|0.18|bug|Emerald ash borer 18a050 60e090 back;Asian longhorned beetle 16161a f4f4f4 spots jaws;Asian lady beetle e87020 16161a spots head round;Marmorated stink bug 8a7458 4a3c2c patches;Red palm weevil c84a20 1c1614 spots jaws;Coconut rhinoceros beetle 2a1a14 4a3024 bighorn
Invasive ant|crab|gd|0.11|bug long|Argentine ant 7a4a28 9a6438;Yellow crazy ant d8b040 a87c28;Asian needle ant 1e1a1c c8842a tips
Invasive reptile|flop|gb|0.5|longtail jaws|Argentine tegu 26262a f0ece0 stripes huge;Nile monitor 3a3a2c d8c050 spots huge;Brown anole 7a5a3c c89a68 small;Veiled tree dragon 6aa848 3a7030 stripes
Invasive snake|snake|gd|0.45||Brown tree snake 8a6a40 c8a870 stripes;California kingsnake 1c1a1a f4ecd8 stripes;Florida python 5a4428 c8a068 patches wide huge
Invasive frog|flop|gb|0.24|hop eyes|Cuban tree frog a09468 6a6040 patches;Coqui frog 9a6a3a c8965a small;Asian painted frog 5a3424 d88a50 back wide
Invasive mammal|quad|gb|0.42|round|Nutria 7a5030 e88028 low thintail;Raccoon dog 7a6a58 1e1c1c tips fluffy;Small Indian mongoose 8a7048 b89c70 low long;American mink 2c1e18 f4f0e8 low long;Muskrat 5a3c28 8a6444 low thintail;Black rat 26242a d0a0a0 low thintail small;Stoat a8683c f4ecd8 low long small;Brushtail possum 8a8a8c e8e4dc bushy pointed
Feral animal|quad|gt|0.8|flop|Feral hog 3a322e 6a5a4c snout wide fluffy tusk;Feral goat 4a3a30 e8e0d4 patches horns;Feral donkey 8a8278 d8d0c4 long tail
Invasive bird|bird|agt|0.32||Common myna 4a3024 f0c020 head;Rose-ringed parakeet 58c040 e84860 tail;Red-whiskered bulbul 5a4a40 f4f0ea belly crest;Javan myna 2a2c32 f0a020 crest;House crow 1a1a1e 7a7a80 head
Invasive crab|crab|bw|0.3||European green crab 4a6a34 a8b060 spots;Chinese mitten crab 7a7048 4a3020 tips;Signal crayfish 6a3a28 3a78b0 tips long;Asian shore crab 7a3a4a c8a090 stripes small
Invasive snail and slug|worm|g|0.24|slow|Golden apple snail c8b070 e0b030 shell;Rosy wolfsnail b88a78 d89088 shell;Spanish slug c85a28 8a3a18;Mud snail 5a5044 2e2822 shell small
Invasive worm|worm|g|0.22||Asian jumping worm 8a5a50 e8d0c8 back;Hammerhead worm c8a050 4a3018 head stripes;New Zealand flatworm 5a3a40 d8b8a8 belly
Invasive sea creature|starfish|bw|0.34||Northern Pacific sea star f0b040 9a50b0 tips;Purple sea star 8a4ab0 d0a0e8 spots
Invasive jelly|tentacle|w|0.35|jelly|Warty comb jelly d8f0f8 c0a0f0;Australian spotted jellyfish 88b0e0 ffffff spots huge
Farm chicken|bird|gt|0.36|comb tail|Baby chick f8dc4c f0a030 chick small;Brown hen a8683c e8c898;Speckled hen f2eee4 4a3c34 spots;Black hen 26242a 3a5a50;Golden hen e8ae50 f8dc98;Big red rooster b8381c 1c4a3a bigtail
`;

export const SPECIES = LIST.trim().split("\n").map(line => {
  const [name, plan, homes, size, features, types] = line.split("|");
  return {
    name, plan, homes, size: Number(size),
    types: types.split(";").map(text => {
      const [, type, main, second, extra = ""] = /^(.*?) ([0-9a-f]{6}) ([0-9a-f]{6})(?: (.*))?$/.exec(text);
      const traits = new Set([...features.split(" "), ...extra.split(" ")].filter(Boolean));
      const scale = traits.has("huge") ? 1.9 : traits.has("small") || traits.has("tiny") ? 0.65 : 1;
      return { name: type, main: parseInt(main, 16), second: parseInt(second, 16), traits, size: Number(size) * scale, plan, kin: name };
    }),
  };
});
export const TYPE_COUNT = SPECIES.reduce((n, s) => n + s.types.length, 0);

// Animals that people took to new places, where they cause trouble. These, and the ones in the species with Invasive in the name.
const INVADERS = ["Cane toad", "African clawed frog", "Egyptian goose", "American bullfrog", "Burmese python", "Green iguana", "Red-eared slider", "Common carp", "Lionfish", "Wild boar", "Brown rat", "House mouse", "Grey squirrel", "House sparrow", "Common starling", "Rock dove", "Quaker parrot", "Giant African snail", "Fire ant", "Japanese beetle", "Colorado potato beetle", "Gypsy moth", "Giant hornet", "Cabbage white", "Red crayfish"];
export const INVASIVE = SPECIES.flatMap(s => s.types.filter(t => /^(Invasive|Feral|Asian carp|Spotted lanternfly|Lanternfly)/.test(s.name) || INVADERS.includes(t.name)).map(t => [s, t]));
const PESTS = new Set(INVASIVE.map(([, type]) => type)), NIP = 0.5; // in Survival, each bite or sting takes half a heart

const BARRELEYE = SPECIES.find(s => s.name === "Barreleye"), BUTTERFLY = SPECIES.find(s => s.name === "Butterfly"), CHICKEN = SPECIES.find(s => s.name === "Farm chicken");

// Prehistoric creatures live only in their own lands.
const ANCIENT = /^(Dinosaur|Prehistoric|Trilobite)/;

// ---------- Made-up species ----------
// 1.8 billion of them. Each number always makes the same creature, and no two numbers make the same one.
// None are stored: a creature is worked out from its number when it's needed.
export const MADE_UP = 1800000000;
const BODIES = SPECIES.filter(s => !ANCIENT.test(s.name) && !/^(Invasive|Feral|Asian carp|Spotted lanternfly|Lanternfly|Barreleye|Farm chicken)/.test(s.name));
const MARKS = [["Spotted", "spots"], ["Striped", "stripes"], ["Patchy", "patches"], ["Stripe-backed", "back"]], SIZES = [["Little ", 0.7], ["", 1], ["Giant ", 1.5]];
const SHADES = [["red", 0xd03028], ["orange", 0xe87c28], ["gold", 0xe0b030], ["yellow", 0xf0e050], ["lime", 0xa8d838], ["green", 0x3c9c40], ["mint", 0x98e0b8], ["teal", 0x209890], ["cyan", 0x40d0e0], ["sky blue", 0x80b8f0], ["blue", 0x3060d8], ["navy", 0x203068],
  ["violet", 0x7048d0], ["purple", 0x903098], ["lilac", 0xc8a0e0], ["pink", 0xf088b8], ["magenta", 0xd82888], ["maroon", 0x702030], ["brown", 0x7a5030], ["tan", 0xc8a070], ["cream", 0xe8dcc0], ["white", 0xe8e8e8], ["grey", 0x888c90], ["black", 0x28282c]];
const PLAIN = new Set(["spots", "stripes", "patches", "tips", "belly", "back", "head", "wings", "warts", "huge", "small", "tiny"]); // left out, so the new marks show
const STEP = 1234567891n; // shares no factor with MADE_UP, so this shuffles the numbers without ever repeating one
function recipe(number) {
  let left = Number(BigInt(number - 1) * STEP % BigInt(MADE_UP));
  const take = n => { const part = left % n; left = Math.floor(left / n); return part; };
  const body = take(BODIES.length), marks = take(MARKS.length), size = take(SIZES.length), main = take(SHADES.length), other = take(SHADES.length - 1);
  return { body, marks, size, main, second: other + (other >= main), shade: left }; // shade is what's left: under 16 x 16 x 16
}
const made = new Map(); // number -> { species, type }, the latest ones
export function madeUp(number) {
  if (made.has(number)) return made.get(number);
  const r = recipe(number), base = BODIES[r.body], tint = [r.shade % 16, Math.floor(r.shade / 16) % 16, Math.floor(r.shade / 256) % 16];
  const main = tint.reduce((color, t, i) => color + (Math.max(0, Math.min(255, (SHADES[r.main][1] >> 16 - i * 8 & 255) + t * 2 - 15)) << 16 - i * 8), 0);
  const traits = new Set([...base.types[r.shade % base.types.length].traits].filter(t => !PLAIN.has(t))).add(MARKS[r.marks][1]);
  const name = `${SIZES[r.size][0]}${MARKS[r.marks][0]} ${SHADES[r.main][0]} and ${SHADES[r.second][0]} ${base.name}`.toLowerCase();
  const type = { name: `${name[0].toUpperCase()}${name.slice(1)} #${number.toLocaleString("en")}`, main, second: SHADES[r.second][1], traits, size: base.size * SIZES[r.size][1], plan: base.plan, kin: base.name, number };
  const animal = { species: { ...base, name: "Made-up species", types: [type] }, type };
  if (made.size > 400) made.delete(made.keys().next().value);
  made.set(number, animal);
  return animal;
}
export const anyNumber = () => 1 + Math.floor(Math.random() * MADE_UP);

// In Survival, hunters come after you when they see you. The others only fight if you hit them or crowd them.
const HUNTERS = /^(Dinosaur: big hunters|Dinosaur: raptors|Prehistoric (flying reptile|sea reptile|fish|crawler|bug))$/;
const HUNTING_TYPES = /^(Smilodon|Dire wolf|Cave lion|Cave bear|Andrewsarchus|Entelodont|Hyaenodon|Thylacoleo|Dimetrodon|Sarcosuchus|Deinosuchus|Postosuchus|Megalania|Gorgonops|Koolasuchus|Terror bird|Anomalocaris|Sea scorpion|Cameroceras)$/;
const GENTLE_TYPES = /^(Leedsichthys|Titanichthys|Bothriolepis|Cephalaspis|Archelon)$/;
const CROWD = 3; // how many can be after you at once
const LAND_LIFE = {
  "Dinosaur Jungle": ["Dinosaur: long necks", "Dinosaur: duck-billed and bone-headed", "Dinosaur: big hunters", "Dinosaur: raptors"],
  "Red Badlands": ["Dinosaur: horned", "Dinosaur: big hunters", "Prehistoric reptile and amphibian"],
  "Ice Age Tundra": ["Prehistoric mammal"],
  "Ancient Sea": ["Prehistoric sea reptile", "Prehistoric fish", "Prehistoric sea creature", "Trilobite"],
  "Fern Prairie": ["Dinosaur: raptors", "Dinosaur: horned", "Dinosaur: plated and armoured", "Dinosaur: duck-billed and bone-headed"],
  "Volcano Land": ["Dinosaur: big hunters", "Dinosaur: plated and armoured", "Prehistoric flying reptile"],
  "Giant Bug Swamp": ["Prehistoric crawler", "Prehistoric bug", "Prehistoric reptile and amphibian"],
  "Flying Reptile Cliffs": ["Prehistoric flying reptile", "Prehistoric bird", "Prehistoric flying reptile"],
};

const FLOCK = 7; // chickens near you, on grass and in towns
const FLUTTER = 9; // butterflies near you in grassy places, as well as the other animals
const NEAR = 24, FAR = 62, MOST = 30; // how close and far animals appear, and how many at once
const pickOne = list => list[Math.floor(Math.random() * list.length)];
const cellOf = pos => pos.map(Math.floor);

// What kind of home the ground at (x, z) is, or null if nothing should appear there.
function homeAt(world, x, z) {
  let y = world.surface(x, z);
  while (y > 1 && BLOCKS[world.get(x, y - 1, z)]?.thin) y--; // plants
  const ground = world.get(x, y - 1, z);
  if (ground === WATER || (y <= WATER_TOP && world.get(x, y + 1, z) === WATER)) return { y, home: "w" };
  if (ground === GRASS) return { y, home: "g" };
  if (ground === SNOW) return { y, home: "s" };
  if (ground === SAND) return { y, home: y <= WATER_TOP + 2 ? "b" : "d" };
  if (ground === LEAVES || BLOCKS[ground]?.clear || ground === LAVA) return null;
  if ([RED_ROCK, BLACK_ROCK, MUD].includes(ground)) return { y, home: "d" };
  return world.settlements?.some(t => Math.abs(t.x - x) <= t.half && Math.abs(t.z - z) <= t.half && y === t.level + 1) ? { y, home: "t" } : null;
}

export class Animals {
  constructor(world) {
    this.world = world;
    this.list = [];
    this.clock = 0;
  }

  // Brings in animals around the player, and lets go of the ones left far behind.
  // In Survival, fight has { spotted(animal), bite(animal, harm) } for when prehistoric ones attack.
  update(player, dt, fight = null) {
    if (this.world.moon) { this.list = []; return; } // nothing lives on the Moon
    this.player = player;
    this.fight = fight;
    this.nipped = Math.max(0, (this.nipped ?? 0) - dt);
    this.list = this.list.filter(a => Math.hypot(a.pos[0] - player.pos[0], a.pos[2] - player.pos[2]) < FAR + 12 && this.world.loaded(a.pos[0], a.pos[2]));
    this.clock -= dt;
    if (this.clock <= 0) {
      this.clock = 0.4;
      const flutter = this.list.reduce((n, a) => n + (a.species === BUTTERFLY || a.species === CHICKEN), 0), chickens = this.list.reduce((n, a) => n + (a.species === CHICKEN), 0);
      for (let tries = 0; tries < 6 && this.list.length - flutter < MOST; tries++) this.arrive(player);
      if (flutter - chickens < FLUTTER) this.flutter(player);
      if (chickens < FLOCK - 2) this.flock(player);
    }
    for (const a of this.list) if (a.ridden) a.lunge = Math.max(0, a.lunge - dt); else if (a.stunned > 0) a.stunned -= dt; else this.step(a, dt);
  }

  // Brings one of these to the player. Returns false if there's nowhere for it, such as a fish on dry land.
  call(species, type, player) {
    const [px, , pz] = player.pos, swims = /[wf]/.test(species.homes) && !/[gbsdt]/.test(species.homes), room = type.size > 1.5 ? 5 : 2;
    const move = species.homes.includes("a") ? "fly" : !swims ? "walk" : species.homes.includes("w") ? "swim" : "float";
    if (this.list.length >= MOST * 2) this.list.shift();
    for (let far = 3.5; far < (swims ? 45 : 14); far += 0.5) for (let turn = 0; turn < 16; turn++) {
      const angle = -player.yaw - Math.PI / 2 + (turn % 2 ? 1 : -1) * Math.ceil(turn / 2) * Math.PI / 8;
      const x = px + Math.cos(angle) * (far + room), z = pz + Math.sin(angle) * (far + room);
      if (x < 2 || z < 2 || x > this.world.w - 2 || z > this.world.d - 2) continue;
      const wet = this.world.get(Math.floor(x), WATER_TOP, Math.floor(z)) === WATER, y = Math.floor(player.pos[1]);
      if (swims !== wet && move !== "fly") continue;
      let floor = y + 3; // stand on whatever is near the player's own height, also indoors
      while (floor > y - 6 && !this.world.solid(Math.floor(x), floor - 1, Math.floor(z))) floor--;
      const a = this.add(species, type, move, [x, floor, z]);
      if (!a) continue;
      a.yaw = Math.atan2(x - px, z - pz); // facing the player
      a.happy = 2;
      if (a.wild) a.rest = 5; // time to step back
      return a;
    }
    return false;
  }

  // An egg hatches at a place. Returns null if this animal can't live there.
  hatch(species, type, [x, y, z]) {
    const homes = species.homes, move = homes.includes("a") && !type.traits.has("nofly") ? "fly" : /[gbsdt]/.test(homes) ? "walk" : homes.includes("w") ? "swim" : "float";
    if (this.list.length >= MOST * 2) this.list.shift();
    const wet = this.world.get(Math.floor(x), WATER_TOP, Math.floor(z)) === WATER, a = (move !== "walk" && move !== "fly") === wet || move === "fly" ? this.add(species, type, move, [x, y, z]) : /w/.test(homes) && wet ? this.add(species, type, "swim", [x, y, z]) : null;
    if (a) a.happy = 1.5;
    return a;
  }

  // The animal the player is pointing at, or null.
  at(eyes, dir, reach) {
    let best = null, least = reach;
    for (const a of this.list) {
      if (a.ridden) continue;
      const to = [a.pos[0] - eyes[0], a.pos[1] + a.tall / 2 - eyes[1], a.pos[2] - eyes[2]], along = to[0] * dir[0] + to[1] * dir[1] + to[2] * dir[2];
      if (along < 0 || along - a.half > least) continue;
      const off = Math.hypot(...to.map((v, i) => v - dir[i] * along));
      if (off < Math.max(0.3, a.half, a.tall / 2)) { least = along; best = a; }
    }
    return best && { animal: best, distance: least };
  }

  arrive(player) {
    const angle = Math.random() * Math.PI * 2, far = NEAR + Math.random() * (FAR - NEAR);
    const x = Math.floor(player.pos[0] + Math.cos(angle) * far), z = Math.floor(player.pos[2] + Math.sin(angle) * far);
    if (x < 3 || z < 3 || x >= this.world.w - 3 || z >= this.world.d - 3) return;
    const spot = homeAt(this.world, x, z);
    if (!spot) return;
    const water = spot.home === "w";
    // Flying species also list the kind of land they fly over. "ab" and plain "a" go anywhere.
    const land = this.world.landAt(x, z);
    const fits = land ? SPECIES.filter(s => LAND_LIFE[land.name].includes(s.name) && (water ? /[wa]/.test(s.homes) : s.homes !== "w")) : SPECIES.filter(s => !ANCIENT.test(s.name) && (water ? /[wf]/.test(s.homes) || s.homes === "ab" : s.homes.includes(spot.home) || s.homes === "a"));
    if (!fits.length) return;
    // Barreleyes turn up in every sea.
    let species = water && Math.random() < 0.22 ? BARRELEYE : pickOne(fits), type = pickOne(species.types);
    if (!land && species !== BARRELEYE && Math.random() < 0.3) for (let tries = 0; tries < 30; tries++) { // a made-up one that can live here
      const number = anyNumber();
      if (!fits.includes(BODIES[recipe(number).body])) continue;
      ({ species, type } = madeUp(number));
      break;
    }
    const move = water && species.homes.includes("w") ? "swim" : species.homes.includes("f") ? "float" : species.homes.includes("a") && !type.traits.has("nofly") ? "fly" : "walk";
    const group = species.size < 1.2 ? 1 + Math.floor(Math.random() * 3) : 1;
    for (let i = 0; i < group && this.list.length < MOST; i++) this.add(species, type, move, [x + 0.5 + i * 1.3, spot.y, z + 0.5 + (i % 2)]);
  }

  // A few butterflies, close enough to see. They like grass, and flowers most of all.
  flutter(player) {
    for (let tries = 0; tries < 12; tries++) {
      const angle = Math.random() * Math.PI * 2, far = 9 + Math.random() * 22, x = Math.floor(player.pos[0] + Math.cos(angle) * far), z = Math.floor(player.pos[2] + Math.sin(angle) * far);
      if (x < 3 || z < 3 || x >= this.world.w - 3 || z >= this.world.d - 3 || this.world.landAt(x, z)) continue;
      const spot = homeAt(this.world, x, z);
      if (spot?.home !== "g" || tries < 8 && !BLOCKS[this.world.get(x, spot.y, z)]?.plant) continue;
      for (let i = 0, n = 1 + Math.floor(Math.random() * 3); i < n; i++) this.add(BUTTERFLY, pickOne(BUTTERFLY.types), "fly", [x + 0.5 + i * 0.8, spot.y, z + 0.5 + (i % 2) * 0.8]);
      return;
    }
  }

  // A hen or a rooster with her chicks
  flock(player) {
    for (let tries = 0; tries < 10; tries++) {
      const angle = Math.random() * Math.PI * 2, far = 10 + Math.random() * 20, x = Math.floor(player.pos[0] + Math.cos(angle) * far), z = Math.floor(player.pos[2] + Math.sin(angle) * far);
      if (x < 3 || z < 3 || x >= this.world.w - 3 || z >= this.world.d - 3 || this.world.landAt(x, z)) continue;
      const spot = homeAt(this.world, x, z);
      if (!spot || !/[gt]/.test(spot.home)) continue;
      const [chick, ...grown] = CHICKEN.types, chicks = Math.floor(Math.random() * 4);
      for (let i = 0; i <= chicks + 1; i++) this.add(CHICKEN, i < 2 ? pickOne(grown) : chick, "walk", [x + 0.5 + (i % 3) * 0.7, spot.y, z + 0.5 + Math.floor(i / 3) * 0.7]);
      return;
    }
  }

  add(species, type, move, [x, y, z]) {
    const half = Math.min(0.9, Math.max(0.12, type.size * 0.4)), tall = Math.max(0.2, type.size * (type.traits.has("tallneck") ? 2.2 : 1.1));
    const a = { species, type, move, half, tall, pos: [x, y + 0.01, z], vel: [0, 0, 0], yaw: Math.random() * 6, turn: 0, wait: 0, speed: 0, walked: Math.random() * 6, grounded: false, happy: 0, high: species === BUTTERFLY ? 0.8 + Math.random() * 1.8 : 3 + Math.random() * 7, flash: 0, lunge: 0 };
    if (ANCIENT.test(species.name)) Object.assign(a, {
      wild: true, hunts: HUNTERS.test(species.name) && !GENTLE_TYPES.test(type.name) || HUNTING_TYPES.test(type.name), land: !!this.world.landAt(x, z),
      health: Math.round(6 + Math.min(4, type.size) * 9), mad: false, rest: 0, look: Math.random(), lost: 0, bite: 0,
    }, { full: Math.round(6 + Math.min(4, type.size) * 9) });
    if (PESTS.has(type)) { // these only come after you if you hit them, but they nip if you get too close
      const health = Math.round(2 + Math.min(3, type.size) * 6);
      Object.assign(a, { wild: true, pest: true, hunts: false, land: false, health, full: health, mad: false, rest: 1, look: Math.random(), lost: 0, bite: 0 });
    }
    if (!a.wild) { // peaceful, unless you hurt it
      const health = Math.round(2 + Math.min(3, type.size) * 6);
      Object.assign(a, { mild: true, hunts: false, land: false, health, full: health, mad: false, rest: 0, look: Math.random(), lost: 0, bite: 0 });
    }
    if (move === "swim") {
      const bed = this.bed(Math.floor(x), Math.floor(z)), room = WATER_TOP + 1 - bed - tall;
      if (room < 0.4) return null; // too shallow for this one
      a.pos[1] = bed + 0.2 + Math.random() * (room - 0.3);
    } else if (move === "float") a.pos[1] = WATER_TOP + 0.75;
    else if (move === "fly") a.pos[1] = y + a.high;
    if (move === "walk" || move === "fly" ? blocked(this.world, a) : !this.wet(a, a.pos)) return null;
    this.list.push(a);
    return a;
  }

  bed(x, z) {
    let y = WATER_TOP;
    while (y > 0 && this.world.get(x, y, z) === WATER) y--;
    return y + 1;
  }
  // Is there water all around this place?
  wet(a, [x, y, z]) {
    const r = Math.max(a.half, a.type.size * 0.5);
    return [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([i, k]) => this.world.get(...cellOf([x + i, y + 0.1, z + k])) === WATER
      && (a.move === "float" || this.world.get(...cellOf([x + i, y + a.tall * 0.8, z + k])) === WATER));
  }

  // ---------- Fighting, in Survival ----------
  // How far the player is from this animal, and whether it can see them.
  view(a) {
    const { pos } = this.player, from = [a.pos[0], a.pos[1] + a.tall * 0.7, a.pos[2]], to = [pos[0] - from[0], pos[1] + 1.1 - from[1], pos[2] - from[2]], length = Math.hypot(...to) || 1;
    return { flat: Math.hypot(to[0], to[2]), up: Math.abs(pos[1] + 0.9 - Math.max(a.pos[1], Math.min(a.pos[1] + a.tall, pos[1] + 0.9))), clear: () => !this.world.raycast(from, to.map(v => v / length), length, true) };
  }
  anger(a) {
    if (a.mad) return;
    a.mad = true;
    a.lost = 0;
    a.bite = 0.6;
    a.happy = 0;
    this.fight?.spotted(a);
  }
  calm(a, rest = 12) {
    a.mad = false;
    a.rest = rest;
    a.wait = 0;
  }
  temper(a, dt) {
    a.rest = Math.max(0, a.rest - dt);
    if (!this.fight) return a.mad && this.calm(a, 0);
    if (a.pest && !a.mad && !a.rest && !this.nipped) {
      const { flat, up, clear } = this.view(a);
      if (flat < a.half + 0.95 && up < 1 && clear()) { a.rest = 3; a.lunge = 0.3; this.nip(a); }
    }
    a.look -= dt;
    if (a.look > 0) return;
    a.look = 0.3;
    const { flat, up, clear } = this.view(a), { pos } = this.player, fled = a.land && !this.world.landAt(pos[0], pos[2]);
    if (a.mad) { // gives up when you leave its land, get far away, or stay out of sight
      a.lost = clear() ? 0 : a.lost + 0.3;
      if (fled || flat > 30 || a.lost > 6) this.calm(a);
      return;
    }
    if (a.pest || a.mild || a.rest || fled || this.list.filter(o => o.mad && !o.pest && !o.mild).length >= CROWD) return;
    const near = a.hunts ? 16 + a.type.size * 2 : a.half + 1.8;
    if (flat < near && up < 9 && (a.hunts || Math.random() < 0.25) && clear()) this.anger(a);
  }
  chase(a, dt) {
    const { pos } = this.player, dx = pos[0] - a.pos[0], dz = pos[2] - a.pos[2], reach = a.half + Math.min(1.8, 0.7 + a.type.size * 0.35);
    const { flat, up, clear } = this.view(a), close = flat < reach;
    if (flat > 0.1) a.yaw = Math.atan2(-dx, -dz);
    a.turn = 0;
    a.speed = close ? 0 : a.type.traits.has("slow") ? 2 : a.move === "fly" ? 4.4 : 3.9;
    if (a.move === "swim") a.rise = Math.max(-2, Math.min(2, (pos[1] + 0.6 - a.pos[1] - a.tall / 2) * 1.5));
    a.bite = Math.max(0, a.bite - dt);
    if (!close || up > 1.2 || a.bite || !clear()) return;
    a.bite = 1.5;
    a.lunge = 0.3;
    if (a.pest || a.mild && a.type.size < 0.7) return this.nip(a);
    this.fight.bite(a, a.type.size < 0.7 ? 1 : a.type.size < 2 ? 2 : 3);
  }
  // Half a heart, and never from a whole swarm at once.
  nip(a) {
    if (this.nipped) return;
    this.nipped = 1.5;
    this.fight.bite(a, NIP);
  }
  // The player hits one. Returns true if that beat it.
  strike(a, damage) {
    a.health -= damage;
    a.flash = 0.2;
    a.lost = 0;
    this.anger(a);
    if (a.health > 0) return false;
    this.list.splice(this.list.indexOf(a), 1);
    return true;
  }

  // Some carp jump right out of the water. Returns true while one is on its way up, or in the air.
  leap(a, dx, dz, dt) {
    const { world } = this, top = WATER_TOP + 0.95 - a.tall, { pos } = this.player;
    if (!a.jump) {
      if (Math.random() > dt * 0.16 || Math.hypot(pos[0] - a.pos[0], pos[2] - a.pos[2]) > 34) return false;
      a.jump = "up";
      a.wait = 3;
    }
    if (a.jump === "up") { // to the surface first
      const to = [a.pos[0] + dx * dt, Math.min(top, a.pos[1] + 5 * dt), a.pos[2] + dz * dt];
      if (!this.wet(a, to)) { a.jump = null; return false; }
      a.pos = to;
      a.lean = 0.8;
      if (to[1] < top) return true;
      a.jump = "air";
      a.fall = 7 + Math.random() * 2;
      this.splash?.([a.pos[0], WATER_TOP + 1, a.pos[2]]);
    }
    const to = [a.pos[0] - Math.sin(a.yaw) * 2.6 * dt, a.pos[1] + a.fall * dt, a.pos[2] - Math.cos(a.yaw) * 2.6 * dt], r = Math.max(a.half, a.type.size * 0.5);
    // Only over water, with nothing in the way
    if ([[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([i, k]) => world.get(...cellOf([to[0] + i, WATER_TOP, to[2] + k])) !== WATER || world.solid(...cellOf([to[0] + i, Math.max(to[1], WATER_TOP + 1), to[2] + k])))) { to[0] = a.pos[0]; to[2] = a.pos[2]; a.yaw += 3 * dt; }
    if (a.fall > 0 && world.solid(...cellOf([to[0], to[1] + a.tall, to[2]]))) { a.fall = 0; to[1] = a.pos[1]; }
    a.pos = to;
    a.fall -= 15 * dt;
    a.lean = Math.max(-1, Math.min(0.9, a.fall * 0.13));
    if (a.pos[1] > top - 0.15 || a.fall > 0) return true;
    a.jump = null;
    a.lean = 0;
    a.rise = -0.4;
    a.pos[1] = top - 0.15;
    this.splash?.([a.pos[0], WATER_TOP + 1, a.pos[2]]);
    return true;
  }

  step(a, dt) {
    const { world } = this, { traits } = a.type;
    a.happy = Math.max(0, a.happy - dt);
    a.flash = Math.max(0, a.flash - dt);
    a.lunge = Math.max(0, a.lunge - dt);
    a.wait -= dt;
    if (a.wild || a.mad) this.temper(a, dt);
    if (a.wait <= 0) { // choose what to do next
      const resting = a.move === "walk" && Math.random() < 0.45;
      a.wait = 2 + Math.random() * 4;
      a.turn = (Math.random() - 0.5) * 1.2;
      const pace = { walk: 1.3, fly: 4.2, swim: a.species.plan === "starfish" || a.species.plan === "urchin" ? 0.05 : 1.9, float: 0.7 }[a.move] * (0.7 + Math.random() * 0.6);
      a.speed = resting ? 0 : traits.has("slow") ? 0.3 : pace * Math.min(1.4, 0.7 + a.type.size * 0.4);
      if (a.species === BUTTERFLY) { // they wander about slowly, turning a lot
        a.speed = 0.5 + Math.random() * 1.1;
        a.turn *= 3;
        a.wait *= 0.5;
      }
      a.rise = (Math.random() - 0.5) * 0.8;
    }
    if (a.happy && !a.mad) a.speed = Math.min(a.speed, 0.2);
    if (a.mad) this.chase(a, dt);
    a.yaw += a.turn * dt;
    const dx = -Math.sin(a.yaw) * a.speed, dz = -Math.cos(a.yaw) * a.speed;
    a.walked += (a.move === "fly" ? 9 : a.speed * 2.4 / Math.sqrt(a.type.size)) * dt;

    if (traits.has("leaps") && a.move === "swim" && this.leap(a, dx, dz, dt)) return;
    if (a.move === "swim" || a.move === "float") {
      const to = [a.pos[0] + dx * dt, a.pos[1] + (a.move === "swim" ? a.rise * dt : 0), a.pos[2] + dz * dt];
      if (this.wet(a, to)) a.pos = to;
      else {
        a.yaw += 2.4 * dt; // turn until the way is clear
        a.rise *= -1;
      }
      return;
    }
    if (a.move === "fly") {
      const x = Math.floor(a.pos[0]), z = Math.floor(a.pos[2]);
      const floor = world.inside(x, 0, z) ? world.surface(x, z) : WATER_TOP, height = a.mad ? this.player.pos[1] + 0.6 : Math.min(floor + a.high, H + 6);
      a.vel = [dx, Math.max(a.mad ? -5 : -2.5, Math.min(3, (height - a.pos[1]) * 1.2)) + Math.sin(a.walked * 0.4) * 0.3, dz];
      moveAxis(world, a, 1, a.vel[1] * dt);
      const hitX = moveAxis(world, a, 0, dx * dt), hitZ = moveAxis(world, a, 2, dz * dt);
      if (hitX || hitZ) a.yaw += 3 * dt;
      return;
    }

    // Walking: stay out of water and lava, don't step off cliffs, and hop up single blocks.
    const ahead = [a.pos[0] + dx * 0.5, a.pos[1], a.pos[2] + dz * 0.5], [ax, ay, az] = cellOf(ahead);
    let drop = 0;
    while (drop < 4 && !world.solid(ax, ay - 1 - drop, az)) drop++;
    const below = world.get(ax, ay - 1, az);
    const unsafe = a.speed && a.grounded && (drop > 2 || below === WATER || below === LAVA || world.get(ax, ay, az) === WATER);
    if (unsafe) a.yaw += 3 * dt;
    a.vel[0] = unsafe ? 0 : dx;
    a.vel[2] = unsafe ? 0 : dz;
    if (a.grounded && a.speed && !unsafe && (a.wall || traits.has("hop"))) a.vel[1] = a.wall ? 8 : 3.6;
    a.vel[1] = Math.max(a.vel[1] - 24 * dt, -30);
    if (world.get(...cellOf(a.pos)) === WATER) a.vel[1] = 2;
    a.grounded = false;
    moveAxis(world, a, 1, a.vel[1] * dt);
    const hitX = moveAxis(world, a, 0, a.vel[0] * dt), hitZ = moveAxis(world, a, 2, a.vel[2] * dt);
    a.stuck = a.wall && (hitX || hitZ) ? (a.stuck ?? 0) + dt : 0;
    a.wall = hitX || hitZ;
    if (a.stuck > 0.6) {
      a.yaw += 1.5 + Math.random();
      a.stuck = 0;
    }
  }
}
