import type { PrismaClient } from "./generated/prisma/client";

export type SeedObjectives = {
  coins: number;
  key: boolean;
  gate: boolean;
  chest: boolean;
  exit: boolean;
  cores?: number;
  switches?: number;
  plates?: number;
  rescue?: number;
  guardians?: number;
  npcs?: number;
  enemies?: number;
};

export type SeedEnemy = {
  id?: string;
  type: "drone" | "turret" | "boss";
  x: number;
  y: number;
  hp?: number;
};

export type SeedPlatformerEnemy = {
  id?: string;
  type: "slime" | "bat" | "knight" | "boss";
  x: number;
  y: number;
  hp?: number;
};

export type SeedPatrol = {
  path: string[];
};

export type SeedLevel = {
  slug: string;
  title: string;
  summary: string;
  mission: string;
  hints: string[];
  grid: string[];
  patrols?: SeedPatrol[];
  enemies?: SeedEnemy[];
  health?: number;
  lives?: number;
  weaponDamage?: number;
  platformerEnemies?: SeedPlatformerEnemy[];
  tileSize?: number;
  theme?: string;
  timeLimitMs?: number;
  spawn?: { x: number; y: number };
  checkpoint?: { x: number; y: number };
  exit?: { x: number; y: number };
  objectives: SeedObjectives;
  commands: string[];
  starterCode: string;
  commandLimit: number;
  xpReward: number;
  coinPoints: number;
  clearBonus: number;
  noHintBonus: number;
};

export type SeedGame = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  coverIcon: string;
  kind: "treasure" | "robot" | "wizard" | "warrior" | "platformer";
  levels: SeedLevel[];
};

const LOST_TREASURE_LEVELS: SeedLevel[] = [
  {
    slug: "first-adventure",
    title: "First Adventure",
    summary: "Learn to move and collect your first coin.",
    mission:
      "Mira the adventurer has found an old map. Walk to the shiny coin, collect it, and then reach the glowing exit. Remember: commands run from top to bottom.",
    hints: [
      "moveForward() moves one tile up, moveBackward() moves down.",
      "moveLeft() and moveRight() step sideways one tile.",
      "You must stand on a coin before collectCoin() can pick it up.",
    ],
    grid: [
      "#########",
      "#S.....##",
      "#.###..##",
      "#..C...##",
      "#..#...E#",
      "#########",
    ],
    objectives: { coins: 1, key: false, gate: false, chest: false, exit: true },
    commands: [
      "moveForward",
      "moveBackward",
      "moveLeft",
      "moveRight",
      "collectCoin",
    ],
    starterCode: `// Help Mira collect the coin, then reach the exit.
moveForward();
`,
    commandLimit: 30,
    xpReward: 60,
    coinPoints: 10,
    clearBonus: 40,
    noHintBonus: 20,
  },
  {
    slug: "forest-explorer",
    title: "Forest Explorer",
    summary: "Navigate around trees and gather three coins plus a key.",
    mission:
      "The forest is full of twisty paths. Collect all three coins, pick up the golden key, then find the exit. Trees block the way, so plan your route carefully.",
    hints: [
      "Draw the route on paper before you write the commands.",
      "collectKey() works when you stand on the key tile.",
      "You do not need to use every command. Keep your route short.",
    ],
    grid: [
      "#############",
      "#S....C....E#",
      "#.###...###.#",
      "#...........#",
      "#.#.#####.#.#",
      "#.#...K...#.#",
      "#.#.#####.#.#",
      "#C.........C#",
      "#############",
    ],
    objectives: { coins: 3, key: true, gate: false, chest: false, exit: true },
    commands: [
      "moveForward",
      "moveBackward",
      "moveLeft",
      "moveRight",
      "collectCoin",
      "collectKey",
    ],
    starterCode: `// Collect 3 coins and the key, then reach the exit.
moveForward();
`,
    commandLimit: 80,
    xpReward: 100,
    coinPoints: 15,
    clearBonus: 60,
    noHintBonus: 30,
  },
  {
    slug: "hidden-treasure",
    title: "Hidden Treasure",
    summary: "Find the key, unlock the gate, and open the treasure chest.",
    mission:
      "The treasure is locked behind a gate. Collect all three coins, find the key, open the gate, open the treasure chest, and finally reach the exit. The chest will only open after the gate is unlocked.",
    hints: [
      "Collect the key before you walk next to the gate.",
      "openGate() unlocks a gate on your tile or right next to you.",
      "Stand beside the chest and call openChest() after the gate is open.",
    ],
    grid: [
      "#############",
      "#S....#.....#",
      "#..C..#..C..#",
      "#.....#.....#",
      "#..C..#..H..#",
      "#.....G.....#",
      "#.....#.....#",
      "#K....#....E#",
      "#############",
    ],
    objectives: { coins: 3, key: true, gate: true, chest: true, exit: true },
    commands: [
      "moveForward",
      "moveBackward",
      "moveLeft",
      "moveRight",
      "collectCoin",
      "collectKey",
      "openGate",
      "openChest",
    ],
    starterCode: `// Collect the coins and the key first.
// Then open the gate, open the chest, and escape!
moveForward();
`,
    commandLimit: 120,
    xpReward: 150,
    coinPoints: 20,
    clearBonus: 80,
    noHintBonus: 40,
  },
];

const ROBOT_TRAINING_COMMANDS = [
  "moveForward",
  "moveBackward",
  "moveLeft",
  "moveRight",
  "collectCore",
  "wait",
];

const ROBOT_RESCUE_LEVELS: SeedLevel[] = [
  {
    slug: "robot-training",
    title: "Robot Training",
    summary: "Learn to move RX-7 and collect your first energy core.",
    mission:
      "Welcome to the factory, engineer! RX-7 is a small rescue robot. Roll to the glowing energy core, collect it, and then reach the exit pad. Commands run from top to bottom, one line at a time.",
    hints: [
      "moveRight() and moveLeft() move sideways. moveBackward() moves down.",
      "Stand on or beside the core, then call collectCore().",
      "The exit only opens when every objective is complete.",
    ],
    grid: [
      "#########",
      "#S......#",
      "#.#####.#",
      "#..C....#",
      "#.#####.#",
      "#......X#",
      "#########",
    ],
    objectives: {
      coins: 0,
      key: false,
      gate: false,
      chest: false,
      exit: true,
      cores: 1,
    },
    commands: ROBOT_TRAINING_COMMANDS,
    starterCode: `// Guide RX-7 to the energy core, then to the exit.
moveRight();
moveRight();
`,
    commandLimit: 40,
    xpReward: 60,
    coinPoints: 10,
    clearBonus: 40,
    noHintBonus: 20,
  },
  {
    slug: "laser-factory",
    title: "Laser Factory",
    summary: "Use if / else to react to walls and laser barriers.",
    mission:
      "The factory is guarded by laser barriers. Find the switch to shut the lasers down, collect the energy core, and escape through the exit. Use `if (isLaserAhead())` and `if (isPathClear())` to let RX-7 decide what to do next.",
    hints: [
      "Conditions use checks like isLaserAhead() and isPathClear().",
      "activateSwitch() works when RX-7 stands on or beside a switch.",
      "An if / else block runs one branch, then continues below it.",
    ],
    grid: [
      "###########",
      "#S...1....#",
      "#.#####.#.#",
      "#..C..#.#.#",
      "#.#####.#L#",
      "#..L....#.#",
      "#.#####.#.#",
      "#.......#X#",
      "###########",
    ],
    objectives: {
      coins: 0,
      key: false,
      gate: false,
      chest: false,
      exit: true,
      cores: 1,
      switches: 1,
    },
    commands: [
      ...ROBOT_TRAINING_COMMANDS,
      "activateSwitch",
      "isPathClear",
      "isLaserAhead",
      "isSwitchNearby",
    ],
    starterCode: `// Shut down the lasers, grab the core, then escape.
if (isLaserAhead()) {
  moveLeft();
} else {
  moveForward();
}
`,
    commandLimit: 120,
    xpReward: 100,
    coinPoints: 15,
    clearBonus: 60,
    noHintBonus: 30,
  },
  {
    slug: "security-room",
    title: "Security Room",
    summary: "Combine pressure plates, switches, doors and AND logic.",
    mission:
      "This room is sealed by a security door. Press the pressure plate to open the pressure door, activate the switch to unlock the security door, collect the core, and reach the exit. Try `if (isDoorAhead() && isSwitchNearby())` to plan each step.",
    hints: [
      "A pressure plate opens the door marked Q while the plate is pressed.",
      "A switch unlocks security doors (D) and turns lasers off.",
      "Use && when two checks must both be true. Use ! for not.",
    ],
    grid: [
      "###########",
      "#S...D...X#",
      "#.#####.###",
      "#..C..#.###",
      "#.#####.###",
      "#....P.Q1.#",
      "#.#####.###",
      "#.......###",
      "###########",
    ],
    objectives: {
      coins: 0,
      key: false,
      gate: false,
      chest: false,
      exit: true,
      cores: 1,
      switches: 1,
      plates: 1,
    },
    commands: [
      ...ROBOT_TRAINING_COMMANDS,
      "activateSwitch",
      "isPathClear",
      "isDoorAhead",
      "isSwitchNearby",
      "onPressurePlate",
    ],
    starterCode: `// The door ahead needs the switch. The Q door needs the plate.
if (isDoorAhead() && isSwitchNearby()) {
  activateSwitch();
}
moveLeft();
`,
    commandLimit: 140,
    xpReward: 150,
    coinPoints: 20,
    clearBonus: 80,
    noHintBonus: 40,
  },
  {
    slug: "rescue-mission",
    title: "Rescue Mission",
    summary: "Rescue two robots while sentries patrol the corridors.",
    mission:
      "Two robots are trapped in the factory, and sentries are rolling through the halls. Rescue both robots, collect the energy core, and reach the exit. Use `if (isSentryAhead()) { wait(); }` to let a sentry pass safely.",
    hints: [
      "canRescue() is true when a trapped robot is on or beside RX-7.",
      "isSentryAhead() warns you before stepping into a patrol.",
      "wait() lets one turn pass so a sentry can roll by.",
    ],
    grid: [
      "###########",
      "#S....R...#",
      "#.#######.#",
      "#..C......#",
      "#.#######.#",
      "#....R....#",
      "#.#######.#",
      "#........X#",
      "###########",
    ],
    patrols: [
      { path: ["4,3", "5,3", "6,3"] },
      { path: ["6,5", "7,5", "8,5"] },
    ],
    objectives: {
      coins: 0,
      key: false,
      gate: false,
      chest: false,
      exit: true,
      cores: 1,
      rescue: 2,
    },
    commands: [
      ...ROBOT_TRAINING_COMMANDS,
      "rescueRobot",
      "wait",
      "canRescue",
      "isSentryAhead",
      "isPathClear",
      "coresNearby",
    ],
    starterCode: `// Rescue both robots, collect the core, then escape.
if (canRescue()) {
  rescueRobot();
} else {
  moveForward();
}
`,
    commandLimit: 160,
    xpReward: 200,
    coinPoints: 25,
    clearBonus: 100,
    noHintBonus: 50,
  },
  {
    slug: "final-escape",
    title: "Final Escape",
    summary: "Combine switches, lasers, plates, rescues and sentries.",
    mission:
      "The last room mixes every mechanic. Collect both energy cores, activate the switch to unlock the security door and lasers, rescue the trapped robot, press the pressure plate, and reach the exit. Plan the whole route before you run.",
    hints: [
      "The laser at the top blocks the short path. Take the left corridor first.",
      "The switch unlocks every security door, so the route gets easier after it.",
      "The plate opens the Q door that guards the second core.",
      "Sentries roll one tile on every command, including wait().",
    ],
    grid: [
      "#############",
      "#S....L.....#",
      "#.#########.#",
      "#..C..1.....#",
      "#.#########.#",
      "#....D......#",
      "#.#########.#",
      "#..R...P....#",
      "#.#########.#",
      "#....QC....X#",
      "#############",
    ],
    patrols: [
      { path: ["8,5", "9,5", "10,5"] },
    ],
    objectives: {
      coins: 0,
      key: false,
      gate: false,
      chest: false,
      exit: true,
      cores: 2,
      switches: 1,
      plates: 1,
      rescue: 1,
    },
    commands: [
      ...ROBOT_TRAINING_COMMANDS,
      "activateSwitch",
      "rescueRobot",
      "wait",
      "isPathClear",
      "isLaserAhead",
      "isDoorAhead",
      "isSwitchNearby",
      "canRescue",
      "isSentryAhead",
      "coresNearby",
      "onPressurePlate",
    ],
    starterCode: `// Collect, switch, rescue, plate, escape.
if (isLaserAhead() || isSentryAhead()) {
  wait();
} else {
  moveForward();
}
`,
    commandLimit: 220,
    xpReward: 280,
    coinPoints: 30,
    clearBonus: 140,
    noHintBonus: 70,
  },
];


const WIZARD_BASE_COMMANDS = [
  "moveForward",
  "moveBackward",
  "moveLeft",
  "moveRight",
  "collectCoin",
  "collectKey",
  "openGate",
  "openChest",
  "activateSwitch",
  "banishGuardian",
  "talkToNpc",
  "wait",
];

const FUNCTION_QUEST_LEVELS: SeedLevel[] = [
  {
    slug: "first-spell",
    title: "First Spell",
    summary: "Write your first spell as a reusable function.",
    mission:
      "Welcome to the enchanted castle, young wizard! A spell is a function: you write it once, then cast it by calling its name. Create a spell that walks to the treasure and collects it, then cast the spell and walk to the portal.",
    hints: [
      "Define a spell with function spellName() { ... }.",
      "Run it by writing its name with brackets: spellName();",
      "Commands inside a function run in order, just like normal commands.",
    ],
    grid: [
      "#########",
      "#S......#",
      "#.#####.#",
      "#..C....#",
      "#.#####.#",
      "#......X#",
      "#########",
    ],
    objectives: { coins: 1, key: false, gate: false, chest: false, exit: true },
    commands: [...WIZARD_BASE_COMMANDS, "isPathClear", "isWallAhead"],
    starterCode: `// Define a spell once, then cast it.
function collectTreasure() {
  moveBackward();
  moveBackward();
  moveRight();
  moveRight();
  collectCoin();
}

collectTreasure();

// Now walk to the portal.
moveRight();
moveRight();
moveRight();
moveRight();
moveBackward();
moveBackward();
`,
    commandLimit: 60,
    xpReward: 60,
    coinPoints: 10,
    clearBonus: 40,
    noHintBonus: 20,
  },
  {
    slug: "magic-doors",
    title: "Magic Doors",
    summary: "Reuse one spell many times to cross the castle.",
    mission:
      "The magic door is sealed by a rune switch. Write small spells for stepping and grabbing treasure, then call them whenever you need them. Activate the switch, collect the treasure, and reach the portal.",
    hints: [
      "A function can contain just one command, then you can call it many times.",
      "activateSwitch() works when you stand on or beside a rune switch.",
      "Call the same spell again instead of copying the same commands.",
    ],
    grid: [
      "###########",
      "#S...1....#",
      "#.#####.#.#",
      "#..C..#.#.#",
      "#.#####.#D#",
      "#.......#.#",
      "#.#####.#.#",
      "#.......#X#",
      "###########",
    ],
    objectives: { coins: 1, key: false, gate: false, chest: false, exit: true, switches: 1 },
    commands: [
      ...WIZARD_BASE_COMMANDS,
      "isPathClear",
      "isWallAhead",
      "isSwitchNearby",
      "isDoorAhead",
    ],
    starterCode: `// Two tiny spells you can reuse.
function stepDown() {
  moveBackward();
}

function stepRight() {
  moveRight();
}

stepDown();
stepDown();
stepRight();
stepRight();
collectCoin();
`,
    commandLimit: 120,
    xpReward: 100,
    coinPoints: 15,
    clearBonus: 60,
    noHintBonus: 30,
  },
  {
    slug: "parameter-power",
    title: "Parameter Power",
    summary: "Pass a direction into a spell and let it decide.",
    mission:
      "This spell takes a parameter: a value you give it each time you cast it. Use the direction spell to move through the castle, collect both piles of treasure, pick up the magic key, and reach the portal. Direction codes: 1 = up, 2 = down, 3 = left, 4 = right.",
    hints: [
      "Parameters are declared in the brackets: function go(direction) { ... }.",
      "Compare the parameter with == inside an if block.",
      "Call the spell with different numbers: go(1), go(2), go(3), go(4).",
    ],
    grid: [
      "###########",
      "#S...C...X#",
      "#.###.###.#",
      "#....K....#",
      "#.#######.#",
      "#..C......#",
      "#.#######.#",
      "#.........#",
      "###########",
    ],
    objectives: { coins: 2, key: true, gate: false, chest: false, exit: true },
    commands: [
      ...WIZARD_BASE_COMMANDS,
      "isPathClear",
      "isWallAhead",
      "isSwitchNearby",
      "isGateNearby",
      "hasKey",
    ],
    starterCode: `// One spell, four directions.
function go(direction) {
  if (direction == 1) {
    moveForward();
  }
  if (direction == 2) {
    moveBackward();
  }
  if (direction == 3) {
    moveLeft();
  }
  if (direction == 4) {
    moveRight();
  }
}

go(4);
go(4);
go(4);
go(4);
collectCoin();
`,
    commandLimit: 180,
    xpReward: 150,
    coinPoints: 20,
    clearBonus: 80,
    noHintBonus: 40,
  },
  {
    slug: "treasure-calculator",
    title: "Treasure Calculator",
    summary: "Return a true or false answer from a helper spell.",
    mission:
      "A function can return a value. Write a helper spell that returns true when treasure is nearby, and another that checks the magic gate. Use their answers inside if blocks to collect both piles of treasure, open the gate, open the chest, and escape.",
    hints: [
      "A returning function looks like function hasGold() { return coinsNearby() > 0; }.",
      "Call a returning function inside if: if (hasGold()) { collectCoin(); }.",
      "return true and return false are also allowed.",
    ],
    grid: [
      "###########",
      "#S..C...H.#",
      "#.#######.#",
      "#..C....#.#",
      "#.#######.#",
      "#..K..G...#",
      "#.#######.#",
      "#........X#",
      "###########",
    ],
    objectives: { coins: 2, key: true, gate: true, chest: true, exit: true },
    commands: [
      ...WIZARD_BASE_COMMANDS,
      "isPathClear",
      "isWallAhead",
      "isSwitchNearby",
      "isGateNearby",
      "hasKey",
      "coinsNearby",
    ],
    starterCode: `// Helper spells can return an answer.
function treasureHere() {
  return coinsNearby() > 0;
}

function gateIsHere() {
  return isGateNearby();
}

if (treasureHere()) {
  collectCoin();
}
`,
    commandLimit: 200,
    xpReward: 200,
    coinPoints: 25,
    clearBonus: 100,
    noHintBonus: 50,
  },
  {
    slug: "wizard-master",
    title: "Wizard Master",
    summary: "Combine reusable spells, parameters and answers.",
    mission:
      "The final test mixes every spell you know. Banish both guardians, talk to the castle friend, collect both treasure piles, activate the rune switch, and reach the portal. Split the work into small functions and call them when needed.",
    hints: [
      "make a clearTheWay() spell that banishes a nearby guardian or talks to a friend.",
      "A returning spell like helper() { return isSwitchNearby(); } can drive an if block.",
      "Use direction parameters so one spell can move in any direction.",
    ],
    grid: [
      "###########",
      "#S..!..N..#",
      "#.#######.#",
      "#..C..1...#",
      "#D#######D#",
      "#..!......#",
      "#.#######.#",
      "#..C...X..#",
      "###########",
    ],
    objectives: {
      coins: 2,
      key: false,
      gate: false,
      chest: false,
      exit: true,
      switches: 1,
      guardians: 2,
      npcs: 1,
    },
    commands: [
      ...WIZARD_BASE_COMMANDS,
      "isPathClear",
      "isWallAhead",
      "isSwitchNearby",
      "isGuardianNearby",
      "isNpcNearby",
      "isGateNearby",
      "hasKey",
      "coinsNearby",
    ],
    starterCode: `function clearTheWay() {
  if (isGuardianNearby()) {
    banishGuardian();
  }
  if (isNpcNearby()) {
    talkToNpc();
  }
}

function ready() {
  return isSwitchNearby();
}

clearTheWay();
`,
    commandLimit: 260,
    xpReward: 280,
    coinPoints: 30,
    clearBonus: 140,
    noHintBonus: 70,
  },
];


const WARRIOR_BASE_COMMANDS = [
  "moveUp",
  "moveDown",
  "moveLeft",
  "moveRight",
  "shoot",
  "collectCoins",
  "openChest",
  "wait",
];

const CODE_WARRIORS_LEVELS: SeedLevel[] = [
  {
    slug: "steel-yard",
    title: "Steel Yard",
    summary: "Learn variables and take out the first patrol drones.",
    mission:
      "Welcome to the Steel Yard, pilot Nova! Store a step count in a variable, move through the yard, collect coins, and blast the patrol drones. Your blaster fires in the direction you last moved. Defeat both patrol drones and reach the extraction pad.",
    hints: [
      "Create a variable with let steps = 3; then use it: moveRight(steps).",
      "moveRight(3) moves three tiles in one command.",
      "shoot() fires straight ahead. Face a robot before firing.",
      "collectCoins() picks up coins on your tile and the four tiles beside you.",
    ],
    grid: [
      "###########",
      "#S..C....X#",
      "#.........#",
      "#.........#",
      "#.........#",
      "#.........#",
      "#.........#",
      "#.........#",
      "###########",
    ],
    enemies: [
      { id: "turret-a", type: "turret", x: 6, y: 1 },
      { id: "turret-b", type: "turret", x: 9, y: 5 },
    ],
    health: 8,
    lives: 2,
    weaponDamage: 2,
    objectives: { coins: 1, key: false, gate: false, chest: false, exit: true, enemies: 1 },
    commands: [
      ...WARRIOR_BASE_COMMANDS,
      "isWallAhead",
      "isPathClear",
      "isEnemyAhead",
      "enemiesNearby",
      "enemyCount",
      "coinsNearby",
      "playerHealth",
    ],
    starterCode: `// A variable stores a value you can reuse.
let steps = 3;

moveRight(steps);
collectCoins();
shoot();
`,
    commandLimit: 120,
    xpReward: 90,
    coinPoints: 12,
    clearBonus: 60,
    noHintBonus: 30,
  },
  {
    slug: "reactor-run",
    title: "Reactor Run",
    summary: "Use loops to keep firing until the path is clear.",
    mission:
      "The reactor corridor is guarded by a turret and a patrol drone. Collect both coins, use a for loop to destroy the turret, then use a while loop that keeps shooting while an enemy is ahead. Reach the extraction pad.",
    hints: [
      "A for loop repeats code a fixed number of times: for (let i = 0; i < 2; i++) { shoot(); }.",
      "A while loop repeats while a check is true: while (isEnemyAhead()) { shoot(); }.",
      "isEnemyAhead() looks in the direction Nova is facing.",
      "Move one tile to change facing before shooting a different direction.",
    ],
    grid: [
      "###########",
      "#S........#",
      "#.#######.#",
      "#..C...C..#",
      "#.#######.#",
      "#.........#",
      "#.#######.#",
      "#........X#",
      "###########",
    ],
    enemies: [
      { id: "turret-a", type: "turret", x: 9, y: 3 },
      { id: "drone-a", type: "drone", x: 9, y: 5 },
    ],
    health: 7,
    lives: 1,
    weaponDamage: 2,
    objectives: { coins: 2, key: false, gate: false, chest: false, exit: true, enemies: 2 },
    commands: [
      ...WARRIOR_BASE_COMMANDS,
      "isWallAhead",
      "isPathClear",
      "isEnemyAhead",
      "enemiesNearby",
      "enemyCount",
      "enemyHealthAhead",
      "coinsNearby",
      "playerHealth",
      "livesLeft",
    ],
    starterCode: `// Collect the coins and clear the corridor.
moveDown(2);
moveRight(2);
collectCoins();

for (let i = 0; i < 2; i++) {
  if (isEnemyAhead()) {
    shoot();
  }
}
`,
    commandLimit: 180,
    xpReward: 140,
    coinPoints: 18,
    clearBonus: 80,
    noHintBonus: 40,
  },
  {
    slug: "core-breach",
    title: "Core Breach",
    summary: "Defeat the boss robot with functions, loops and conditions.",
    mission:
      "The invasion leader is hiding in the core chamber, guarded by two drones. Build an attack spell with a while loop, defeat every robot, collect both coins, open the supply chest, and reach the extraction pad. Watch Nova's health and use the safest route you can find.",
    hints: [
      "Write function attack() { while (isEnemyAhead()) { shoot(); } } and call it when a robot is ahead.",
      "Combine checks with && or ||: if (isEnemyAhead() && playerHealth() > 0) { shoot(); }",
      "Boss robots have lots of health. Keep shooting while it is in front of you.",
      "Collect coins with collectCoins() when you are on or beside them.",
      "The chest only opens after every robot is defeated.",
    ],
    grid: [
      "###########",
      "#S.......H#",
      "#.........#",
      "#....C....#",
      "#.........#",
      "#..C......#",
      "#.........#",
      "#....X....#",
      "###########",
    ],
    enemies: [
      { id: "boss-a", type: "boss", x: 7, y: 1, hp: 12 },
      { id: "turret-a", type: "turret", x: 7, y: 3 },
      { id: "turret-b", type: "turret", x: 7, y: 5 },
    ],
    health: 10,
    lives: 2,
    weaponDamage: 3,
    objectives: {
      coins: 2,
      key: false,
      gate: false,
      chest: true,
      exit: true,
      enemies: 3,
    },
    commands: [
      ...WARRIOR_BASE_COMMANDS,
      "isWallAhead",
      "isPathClear",
      "isEnemyAhead",
      "enemiesNearby",
      "enemyCount",
      "enemyHealthAhead",
      "coinsNearby",
      "playerHealth",
      "livesLeft",
    ],
    starterCode: `function attack() {
  while (isEnemyAhead()) {
    shoot();
  }
}

function march(steps) {
  for (let i = 0; i < steps; i++) {
    moveRight(1);
  }
}

attack();
`,
    commandLimit: 260,
    xpReward: 220,
    coinPoints: 25,
    clearBonus: 120,
    noHintBonus: 60,
  },
];

const LEGENDS_OF_CODE_LEVELS: SeedLevel[] = [
  {
    slug: "lost-kingdom",
    title: "The Lost Kingdom",
    summary:
      "Run, double jump and fight through the overgrown ruins to wake the ancient checkpoint and reach the castle gate.",
    mission:
      "Explore the side-scrolling kingdom in real time with the arrow keys or WASD. Collect at least 10 coins, defeat the slimes, the bat, the dark knight and the mini-boss, light the checkpoint, then reach the castle gate. Open the code panel to help the hero with JavaScript.",
    hints: [
      "Use Arrow Left / Right (or A / D) to run, Space to jump, and press J to swing your sword.",
      "Press Space again while airborne to double jump, and jump into a wall to wall-jump.",
      "Press K or useAbility(\"fireball\") to throw a fireball at a distant enemy.",
      "Code actions run live: moveRight(3) walks three tiles, jump() hops, and attack() swings once.",
    ],
    grid: [
      "..........................................................................................",
      "..........................................................................................",
      "..........................................................................................",
      "..........................................................................................",
      "..........................................................................................",
      "..........................................................................................",
      "..........................................................................................",
      "..........................................................................................",
      "..........................................................................................",
      "..........................................................................................",
      "..................................C.C................C.C..................................",
      ".................................####...............####..................................",
      "..........C.C.C............C.C...............C........................C...................",
      ".........######...........#####.............####......................###.................",
      "..........................................................................................",
      "...S....................C.................P...............H.C.......H......C..........X...",
      "####################...#########################...#############..########################",
      "####################...#########################...#############..########################",
    ],
    platformerEnemies: [
      { id: "slime-1", type: "slime", x: 15, y: 15, hp: 2 },
      { id: "slime-2", type: "slime", x: 30, y: 15, hp: 2 },
      { id: "bat-1", type: "bat", x: 36, y: 7, hp: 2 },
      { id: "knight-1", type: "knight", x: 58, y: 15, hp: 3 },
      { id: "boss-1", type: "boss", x: 78, y: 15, hp: 6 },
    ],
    health: 8,
    lives: 3,
    tileSize: 40,
    theme: "forest",
    timeLimitMs: 240000,
    spawn: { x: 3, y: 15 },
    checkpoint: { x: 42, y: 15 },
    exit: { x: 86, y: 15 },
    objectives: {
      coins: 10,
      key: false,
      gate: false,
      chest: false,
      exit: true,
      enemies: 5,
    },
    commands: [
      "moveLeft",
      "moveRight",
      "jump",
      "attack",
      "useAbility",
      "isGrounded",
      "enemiesNearby",
      "coinsNearby",
      "playerHealth",
    ],
    starterCode: `// The kingdom is yours to explore with the keyboard.
// This spell lends a hand when enemies get close.
let nearby = enemiesNearby();

if (nearby > 0) {
  attack();
  useAbility("fireball");
}

if (isGrounded()) {
  jump();
}

moveRight(2);
`,
    commandLimit: 80,
    xpReward: 150,
    coinPoints: 5,
    clearBonus: 30,
    noHintBonus: 15,
  },
];

const GAME_SEEDS: SeedGame[] = [
  {
    slug: "the-lost-treasure",
    title: "The Lost Treasure",
    tagline: "Write code, guide an adventurer, and uncover the hidden treasure.",
    description:
      "Welcome to the Whispering Woods! Mira the adventurer needs your help. Write simple JavaScript commands to move across the forest, collect coins, find keys, unlock gates, and discover the lost treasure. Each level teaches a new coding idea while you explore a hand-built pixel map.",
    coverIcon: "map",
    kind: "treasure",
    levels: LOST_TREASURE_LEVELS,
  },
  {
    slug: "code-warriors",
    title: "Code Warriors: Robot Invasion",
    tagline: "Pilot Nova through robot battlefields using real JavaScript.",
    description:
      "The robot invasion has begun! Pilot Nova, blast enemy drones and turrets, collect coins, and take down the invasion boss. Write JavaScript with variables, functions, loops, and if/else conditions to steer Nova and fire the blaster. Every action is checked by the server, so only a real victory earns XP.",
    coverIcon: "crosshair",
    kind: "warrior",
    levels: CODE_WARRIORS_LEVELS,
  },
  {
    slug: "legends-of-code",
    title: "Legends of Code: The Lost Kingdom",
    tagline: "A real-time fantasy platformer where your code fights beside you.",
    description:
      "The Lost Kingdom has fallen under a shadow. Play as a young hero in a real-time side-scrolling adventure: run, double jump, wall-jump, swing a sword, cast fireballs, and battle slimes, bats, dark knights and a mini-boss. Coins, a checkpoint and a castle gate wait at the end. Use the code panel to command the hero while you play, and every completed run is checked by the server before XP is awarded.",
    coverIcon: "sword",
    kind: "platformer",
    levels: LEGENDS_OF_CODE_LEVELS,
  },
  {
    slug: "function-quest",
    title: "Function Quest",
    tagline: "Cast reusable spells to solve puzzles in an enchanted castle.",
    description:
      "The enchanted castle has lost its magic, and only a clever young wizard can restore it. Write JavaScript functions to create reusable spells: move with a spell you call again and again, pass parameters into a direction spell, and return true or false answers to unlock doors, banish guardians, and reach the treasure rooms. Each level teaches functions, parameters and return values while you explore a hand-built pixel castle.",
    coverIcon: "wand",
    kind: "wizard",
    levels: FUNCTION_QUEST_LEVELS,
  },
  {
    slug: "robot-rescue",
    title: "Robot Rescue",
    tagline: "Program a factory robot to dodge lasers and save its friends.",
    description:
      "Deep inside the Neon Factory, little rescue robot RX-7 is on its first mission. Write JavaScript commands and use if / else logic to avoid laser barriers, activate switches, open security doors, press pressure plates, and rescue trapped robots. Every puzzle teaches booleans, comparisons, AND, OR, and NOT while you explore a hand-built pixel factory.",
    coverIcon: "bot",
    kind: "robot",
    levels: ROBOT_RESCUE_LEVELS,
  },
];

const seedGame = async (prisma: PrismaClient, seed: SeedGame) => {
  const game = await prisma.game.upsert({
    where: { slug: seed.slug },
    update: {
      title: seed.title,
      tagline: seed.tagline,
      description: seed.description,
      coverIcon: seed.coverIcon,
      kind: seed.kind,
      isPublished: true,
    },
    create: {
      slug: seed.slug,
      title: seed.title,
      tagline: seed.tagline,
      description: seed.description,
      coverIcon: seed.coverIcon,
      kind: seed.kind,
      isPublished: true,
    },
  });

  for (const [index, level] of seed.levels.entries()) {
    const data = {
      order: index + 1,
      title: level.title,
      summary: level.summary,
      mission: level.mission,
      hints: level.hints,
      map: {
        grid: level.grid,
        ...(level.patrols ? { patrols: level.patrols } : {}),
        ...(level.enemies ? { enemies: level.enemies } : {}),
        ...(level.health ? { health: level.health } : {}),
        ...(level.lives ? { lives: level.lives } : {}),
        ...(level.weaponDamage ? { weaponDamage: level.weaponDamage } : {}),
        ...(level.platformerEnemies
          ? { platformerEnemies: level.platformerEnemies }
          : {}),
        ...(level.tileSize ? { tileSize: level.tileSize } : {}),
        ...(level.theme ? { theme: level.theme } : {}),
        ...(level.timeLimitMs ? { timeLimitMs: level.timeLimitMs } : {}),
        ...(level.spawn ? { spawn: level.spawn } : {}),
        ...(level.checkpoint ? { checkpoint: level.checkpoint } : {}),
        ...(level.exit ? { exit: level.exit } : {}),
      },
      objectives: level.objectives,
      commands: level.commands,
      starterCode: level.starterCode,
      commandLimit: level.commandLimit,
      xpReward: level.xpReward,
      coinPoints: level.coinPoints,
      clearBonus: level.clearBonus,
      noHintBonus: level.noHintBonus,
    };

    await prisma.gameLevel.upsert({
      where: { gameId_slug: { gameId: game.id, slug: level.slug } },
      update: data,
      create: { ...data, gameId: game.id, slug: level.slug },
    });

    console.log(`Seeded ${seed.title} level ${index + 1}: ${level.title}`);
  }

  await prisma.gameLevel.deleteMany({
    where: {
      gameId: game.id,
      slug: { notIn: seed.levels.map((level) => level.slug) },
    },
  });

  console.log(`Game seed complete: ${seed.title}`);
};

export const seedGames = async (prisma: PrismaClient) => {
  for (const seed of GAME_SEEDS) {
    await seedGame(prisma, seed);
  }
};

export const ROBOT_RESCUE_SEED_LEVELS = ROBOT_RESCUE_LEVELS;
export const FUNCTION_QUEST_SEED_LEVELS = FUNCTION_QUEST_LEVELS;
export const CODE_WARRIORS_SEED_LEVELS = CODE_WARRIORS_LEVELS;
export const LEGENDS_OF_CODE_SEED_LEVELS = LEGENDS_OF_CODE_LEVELS;
