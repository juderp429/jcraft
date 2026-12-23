// Makes new land in the background, so the game doesn't stop for it.

import { makeRegion } from "./world.js";

onmessage = e => {
  const region = makeRegion(e.data);
  postMessage(region, [region.cells.buffer, ...(region.zone ? [region.zone.buffer] : [])]);
};
