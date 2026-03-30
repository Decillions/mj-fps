// Grid: flat row-major array. 0=floor, 1=wall
// gridWidth x gridHeight tiles, tileSize world units each

function row(...cells) { return cells; }

// Helper: build outer-walled grid with some interior walls
function makeGrid(w, h, interior = []) {
  const grid = [];
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      if (r === 0 || r === h - 1 || c === 0 || c === w - 1) {
        grid.push(1);
      } else {
        grid.push(0);
      }
    }
  }
  // Place interior walls
  for (const [r, c] of interior) {
    if (r > 0 && r < h - 1 && c > 0 && c < w - 1) {
      grid[r * w + c] = 1;
    }
  }
  return grid;
}

// Interior wall coordinates [row, col]
const L0_WALLS = [
  // Columns/pillars in open area
  [3,4],[3,5],[4,4],[5,4],[5,5],
  [3,12],[3,13],[4,13],[5,12],[5,13],
  [8,4],[9,4],[9,5],[10,4],
  [8,12],[9,12],[9,13],[10,12],
  [14,6],[14,7],[15,6],
  [14,10],[14,11],[15,11],
  // Central barriers
  [6,7],[6,8],[6,9],[7,7],[7,9],
  [11,7],[11,8],[11,9],[12,7],[12,9],
];

const L1_WALLS = [
  // More complex layout
  [2,3],[2,4],[2,5],[3,5],[4,5],[4,4],
  [2,10],[2,11],[3,10],[4,10],[4,11],[4,12],
  [2,17],[2,18],[3,18],[4,18],[4,17],
  [7,3],[7,4],[8,4],[9,4],[9,3],
  [7,9],[7,10],[7,11],[8,11],[9,11],
  [7,17],[7,18],[8,17],[9,17],[9,18],
  [13,4],[13,5],[14,5],[14,4],[15,4],
  [13,10],[14,10],[14,11],[15,11],
  [13,17],[14,17],[15,17],[15,18],
  [18,5],[18,6],[18,7],[19,7],[20,7],
  [18,13],[18,14],[19,14],[20,14],
  [11,5],[11,6],[12,6],[12,7],
];

const L2_WALLS = [
  [2,4],[2,5],[3,4],[4,4],[4,5],[4,6],
  [2,12],[3,12],[4,12],[4,13],[4,14],
  [2,20],[3,20],[4,20],[4,21],[4,22],
  [8,2],[9,2],[9,3],[10,3],[10,4],
  [8,10],[9,10],[10,10],[10,11],
  [8,18],[9,18],[10,18],[10,19],
  [14,4],[14,5],[15,5],[16,5],[16,6],
  [14,11],[15,11],[16,11],[16,12],
  [14,19],[15,19],[16,19],[16,20],
  [20,6],[21,6],[21,7],[22,7],[22,8],
  [20,13],[21,13],[22,13],[22,14],
  [20,20],[21,20],[22,20],[22,21],
  [11,8],[12,8],[12,9],[11,15],[12,15],[12,16],
];

const L3_WALLS = [
  // Neon city blocks
  [2,4],[2,5],[2,6],[3,6],[4,6],[4,5],[4,4],[4,3],[3,3],
  [2,12],[2,13],[3,12],[4,12],[4,13],
  [2,20],[2,21],[3,21],[4,21],[4,20],
  [8,3],[8,4],[9,3],[10,3],[10,4],[10,5],
  [8,11],[8,12],[9,12],[10,12],[10,11],
  [8,19],[8,20],[9,19],[10,19],[10,20],
  [15,4],[15,5],[16,5],[17,5],[17,4],[17,3],[16,3],
  [15,12],[16,12],[17,12],[17,11],[16,11],
  [15,20],[16,20],[17,20],[17,19],[16,19],
  [21,5],[21,6],[22,6],[23,6],[23,5],
  [21,12],[22,12],[23,12],[23,13],
  [21,19],[22,19],[23,19],[23,20],
  [11,8],[11,9],[12,8],[12,9],[11,16],[11,17],[12,16],
  [18,8],[18,9],[19,8],[18,16],[19,16],[19,17],
];

const L4_WALLS = [
  // Final boss arena - tighter corridors
  [2,4],[2,5],[3,4],[4,4],[4,5],[4,6],[3,6],
  [2,14],[3,14],[4,14],[4,15],[3,15],
  [2,24],[3,24],[4,24],[4,25],[3,25],
  [8,3],[8,4],[9,4],[10,4],[10,3],[9,3],
  [8,14],[9,14],[10,14],[10,15],
  [8,24],[9,24],[10,24],[10,25],
  [14,4],[14,5],[15,5],[16,5],[16,4],[15,4],
  [14,14],[15,14],[16,14],[16,15],[15,15],
  [14,24],[15,24],[16,24],[16,25],
  [20,4],[20,5],[21,5],[22,5],[22,4],[21,4],
  [20,14],[21,14],[22,14],[22,15],[21,15],
  [20,24],[21,24],[22,24],[22,25],[21,25],
  [26,6],[26,7],[27,7],[27,6],[26,8],
  [26,14],[27,14],[27,15],[26,15],
  [26,22],[27,22],[27,23],[26,23],
  [11,9],[11,10],[12,10],[12,9],[11,19],[12,19],[12,20],
  [19,9],[19,10],[20,10],[19,19],[19,20],[20,20],
];

export const LEVELS = [
  {
    id: 0,
    name: 'SECTOR 1: ARRIVAL',
    gridWidth: 20, gridHeight: 20,
    tileSize: 2.0, wallHeight: 3.0,
    grid: makeGrid(20, 20, L0_WALLS),
    playerStart: { gridX: 2, gridZ: 2, yawDeg: 0 },
    exitTile: { gridX: 17, gridZ: 17 },
    ambientColor: 0x223344, ambientIntensity: 0.7,
    dirLightColor: 0x8899bb, dirLightIntensity: 0.8,
    fogColor: 0x111122, fogNear: 6, fogFar: 30,
    floorColor: 0x334455, wallColor: 0x445566, ceilColor: 0x223344,
    weaponUnlock: 'smg',
    music: 'sector1',
  },
  {
    id: 1,
    name: 'SECTOR 2: MILITARY BASE',
    gridWidth: 24, gridHeight: 24,
    tileSize: 2.0, wallHeight: 3.5,
    grid: makeGrid(24, 24, L1_WALLS),
    playerStart: { gridX: 2, gridZ: 2, yawDeg: 0 },
    exitTile: { gridX: 21, gridZ: 21 },
    ambientColor: 0x1a2a1a, ambientIntensity: 0.6,
    dirLightColor: 0x88aa66, dirLightIntensity: 0.9,
    fogColor: 0x0a150a, fogNear: 7, fogFar: 32,
    floorColor: 0x2a3a2a, wallColor: 0x3a5a3a, ceilColor: 0x1a2a1a,
    weaponUnlock: 'shotgun',
    music: 'sector2',
  },
  {
    id: 2,
    name: 'SECTOR 3: RESEARCH LAB',
    gridWidth: 26, gridHeight: 26,
    tileSize: 2.0, wallHeight: 4.0,
    grid: makeGrid(26, 26, L2_WALLS),
    playerStart: { gridX: 2, gridZ: 2, yawDeg: 0 },
    exitTile: { gridX: 23, gridZ: 23 },
    ambientColor: 0x2a1a3a, ambientIntensity: 0.65,
    dirLightColor: 0xaa88ff, dirLightIntensity: 0.8,
    fogColor: 0x100a18, fogNear: 8, fogFar: 34,
    floorColor: 0x1a1a2a, wallColor: 0x2a1a4a, ceilColor: 0x150f20,
    weaponUnlock: 'rpg',
    music: 'sector3',
  },
  {
    id: 3,
    name: 'SECTOR 4: NEON CITY',
    gridWidth: 28, gridHeight: 28,
    tileSize: 2.0, wallHeight: 4.5,
    grid: makeGrid(28, 28, L3_WALLS),
    playerStart: { gridX: 2, gridZ: 2, yawDeg: 0 },
    exitTile: { gridX: 25, gridZ: 25 },
    ambientColor: 0x001a2a, ambientIntensity: 0.5,
    dirLightColor: 0x00ccff, dirLightIntensity: 1.0,
    fogColor: 0x00080f, fogNear: 8, fogFar: 36,
    floorColor: 0x001520, wallColor: 0x002540, ceilColor: 0x000d18,
    weaponUnlock: 'energy_rifle',
    music: 'sector4',
  },
  {
    id: 4,
    name: 'FINAL SECTOR: COMMAND',
    gridWidth: 30, gridHeight: 30,
    tileSize: 2.0, wallHeight: 5.0,
    grid: makeGrid(30, 30, L4_WALLS),
    playerStart: { gridX: 2, gridZ: 2, yawDeg: 0 },
    exitTile: { gridX: 27, gridZ: 27 },
    ambientColor: 0x2a0000, ambientIntensity: 0.6,
    dirLightColor: 0xff4400, dirLightIntensity: 1.0,
    fogColor: 0x150000, fogNear: 8, fogFar: 38,
    floorColor: 0x1a0000, wallColor: 0x3a0000, ceilColor: 0x120000,
    weaponUnlock: 'tank',
    music: 'sector5',
  },
];
