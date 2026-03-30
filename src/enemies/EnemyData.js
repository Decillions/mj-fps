// Enemy spawn definitions per level
// patrolPath is array of world positions [{x, z}, ...]
export const ENEMY_SPAWNS = [
  // Level 0 - Sector 1
  [
    { type: 'soldier', x: 10, z: 5,  patrol: [{x:10,z:5},{x:10,z:9}] },
    { type: 'soldier', x: 5,  z: 15, patrol: [{x:5,z:15},{x:9,z:15}] },
    { type: 'soldier', x: 20, z: 8,  patrol: [{x:20,z:8},{x:20,z:14}] },
    { type: 'soldier', x: 25, z: 20, patrol: [{x:25,z:20},{x:20,z:20}] },
  ],
  // Level 1 - Sector 2
  [
    { type: 'soldier', x: 8,  z: 6,  patrol: [{x:8,z:6},{x:14,z:6}] },
    { type: 'soldier', x: 6,  z: 18, patrol: [{x:6,z:18},{x:6,z:24}] },
    { type: 'soldier', x: 20, z: 6,  patrol: [{x:20,z:6},{x:26,z:6}] },
    { type: 'soldier', x: 24, z: 18, patrol: [{x:24,z:18},{x:18,z:18}] },
    { type: 'soldier', x: 14, z: 24, patrol: [{x:14,z:24},{x:14,z:18}] },
    { type: 'robot',   x: 16, z: 14, patrol: [{x:16,z:14},{x:10,z:14}] },
  ],
  // Level 2 - Sector 3
  [
    { type: 'soldier', x: 6,  z: 6,  patrol: [{x:6,z:6},{x:12,z:6}] },
    { type: 'soldier', x: 6,  z: 18, patrol: [{x:6,z:18},{x:6,z:24}] },
    { type: 'soldier', x: 20, z: 6,  patrol: [{x:20,z:6},{x:26,z:6}] },
    { type: 'soldier', x: 26, z: 20, patrol: [{x:26,z:20},{x:20,z:20}] },
    { type: 'soldier', x: 14, z: 26, patrol: [{x:14,z:26},{x:14,z:20}] },
    { type: 'robot',   x: 12, z: 12, patrol: [{x:12,z:12},{x:18,z:12}] },
    { type: 'robot',   x: 20, z: 22, patrol: [{x:20,z:22},{x:14,z:22}] },
    { type: 'robot',   x: 24, z: 10, patrol: [{x:24,z:10},{x:18,z:10}] },
  ],
  // Level 3 - Sector 4
  [
    { type: 'soldier', x: 4,  z: 4,  patrol: [{x:4,z:4},{x:10,z:4}] },
    { type: 'soldier', x: 4,  z: 24, patrol: [{x:4,z:24},{x:10,z:24}] },
    { type: 'soldier', x: 26, z: 4,  patrol: [{x:26,z:4},{x:20,z:4}] },
    { type: 'soldier', x: 26, z: 24, patrol: [{x:26,z:24},{x:20,z:24}] },
    { type: 'soldier', x: 14, z: 4,  patrol: [{x:14,z:4},{x:14,z:10}] },
    { type: 'soldier', x: 14, z: 24, patrol: [{x:14,z:24},{x:14,z:18}] },
    { type: 'soldier', x: 4,  z: 14, patrol: [{x:4,z:14},{x:10,z:14}] },
    { type: 'soldier', x: 26, z: 14, patrol: [{x:26,z:14},{x:20,z:14}] },
    { type: 'robot',   x: 10, z: 10, patrol: [{x:10,z:10},{x:18,z:10}] },
    { type: 'robot',   x: 18, z: 18, patrol: [{x:18,z:18},{x:10,z:18}] },
    { type: 'robot',   x: 10, z: 18, patrol: [{x:10,z:18},{x:10,z:10}] },
    { type: 'robot',   x: 18, z: 10, patrol: [{x:18,z:10},{x:18,z:18}] },
  ],
  // Level 4 - Final Sector
  [
    { type: 'soldier', x: 4,  z: 4,  patrol: [{x:4,z:4},{x:12,z:4}] },
    { type: 'soldier', x: 4,  z: 28, patrol: [{x:4,z:28},{x:12,z:28}] },
    { type: 'soldier', x: 28, z: 4,  patrol: [{x:28,z:4},{x:20,z:4}] },
    { type: 'soldier', x: 28, z: 28, patrol: [{x:28,z:28},{x:20,z:28}] },
    { type: 'soldier', x: 16, z: 4,  patrol: [{x:16,z:4},{x:16,z:10}] },
    { type: 'soldier', x: 16, z: 28, patrol: [{x:16,z:28},{x:16,z:22}] },
    { type: 'soldier', x: 4,  z: 16, patrol: [{x:4,z:16},{x:10,z:16}] },
    { type: 'soldier', x: 28, z: 16, patrol: [{x:28,z:16},{x:22,z:16}] },
    { type: 'soldier', x: 10, z: 10, patrol: [{x:10,z:10},{x:22,z:10}] },
    { type: 'soldier', x: 22, z: 22, patrol: [{x:22,z:22},{x:10,z:22}] },
    { type: 'robot',   x: 8,  z: 8,  patrol: [{x:8,z:8},{x:24,z:8}] },
    { type: 'robot',   x: 24, z: 24, patrol: [{x:24,z:24},{x:8,z:24}] },
    { type: 'robot',   x: 8,  z: 24, patrol: [{x:8,z:24},{x:24,z:8}] },
    { type: 'robot',   x: 24, z: 8,  patrol: [{x:24,z:8},{x:8,z:24}] },
    { type: 'robot',   x: 16, z: 16, patrol: [{x:16,z:16},{x:20,z:16}] },
    { type: 'robot',   x: 14, z: 14, patrol: [{x:14,z:14},{x:14,z:18}] },
  ],
];
