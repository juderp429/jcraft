// Moving upright boxes (the player and enemies) through the block world.
// A body is { pos, vel, half, tall, grounded }, with pos at the middle of its feet.

export function blocked(world, { pos, half, tall }) {
  for (let x = Math.floor(pos[0] - half); x <= Math.floor(pos[0] + half); x++)
    for (let y = Math.floor(pos[1]); y <= Math.floor(pos[1] + tall); y++)
      for (let z = Math.floor(pos[2] - half); z <= Math.floor(pos[2] + half); z++)
        if (world.solid(x, y, z)) return true;
  return false;
}

// Moves along one axis and stops at walls. Returns true if something was hit.
export function moveAxis(world, body, axis, amount) {
  const { pos, vel, half, tall } = body;
  pos[axis] += amount;
  if (!blocked(world, body)) return false;
  const low = axis === 1 ? 0 : half, high = axis === 1 ? tall : half, gap = 0.001;
  if (amount > 0) pos[axis] = Math.floor(pos[axis] + high) - high - gap;
  else pos[axis] = Math.floor(pos[axis] - low) + 1 + low + gap;
  if (axis === 1 && amount < 0) body.grounded = true;
  vel[axis] = 0;
  return true;
}
