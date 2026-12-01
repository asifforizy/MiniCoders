export const GAME_ACTION_NAMES = [
  "moveForward",
  "moveBackward",
  "moveLeft",
  "moveRight",
  "moveUp",
  "moveDown",
  "collectCoin",
  "collectCoins",
  "collectKey",
  "openGate",
  "openChest",
  "collectCore",
  "activateSwitch",
  "rescueRobot",
  "banishGuardian",
  "talkToNpc",
  "shoot",
  "jump",
  "attack",
  "useAbility",
  "wait",
] as const;

export type GameActionName = (typeof GAME_ACTION_NAMES)[number];

export const GAME_SENSOR_NAMES = [
  "isPathClear",
  "isWallAhead",
  "isLaserAhead",
  "isDoorAhead",
  "isSwitchNearby",
  "onPressurePlate",
  "canRescue",
  "isSentryAhead",
  "isGuardianNearby",
  "isNpcNearby",
  "isGateNearby",
  "isEnemyAhead",
  "isGrounded",
  "hasKey",
] as const;

export type GameSensorName = (typeof GAME_SENSOR_NAMES)[number];

export const GAME_NUMBER_SENSOR_NAMES = [
  "coresNearby",
  "rescuedNearby",
  "coinsNearby",
  "enemiesNearby",
  "enemyCount",
  "enemyHealthAhead",
  "playerHealth",
  "livesLeft",
] as const;

export type GameNumberSensorName = (typeof GAME_NUMBER_SENSOR_NAMES)[number];

export const GAME_COMPARISON_OPERATORS = [
  "==",
  "===",
  "!=",
  "!==",
  ">",
  ">=",
  "<",
  "<=",
] as const;

export type GameComparisonOperator =
  (typeof GAME_COMPARISON_OPERATORS)[number];

export type GameAction = {
  name: GameActionName;
  line: number;
  column: number;
};

/** Unified safe expression tree. No property access or dynamic code. */
export type GameExpression =
  | { kind: "literal"; value: number | boolean | string }
  | { kind: "variable"; name: string }
  | { kind: "sensor"; name: GameSensorName }
  | { kind: "numberSensor"; name: GameNumberSensorName }
  | { kind: "call"; name: string; args: GameExpression[] }
  | { kind: "not"; operand: GameExpression }
  | { kind: "negate"; operand: GameExpression }
  | {
      kind: "binary";
      operator: string;
      left: GameExpression;
      right: GameExpression;
    };

export type GameStatement =
  | { kind: "command"; action: GameAction }
  | {
      kind: "action";
      name: GameActionName;
      args: GameExpression[];
      line: number;
      column: number;
    }
  | {
      kind: "if";
      test: GameExpression;
      consequent: GameStatement[];
      alternate: GameStatement[];
    }
  | { kind: "call"; name: string; args: GameExpression[]; line: number; column: number }
  | { kind: "return"; value: GameExpression | null; line: number; column: number }
  | {
      kind: "declare";
      name: string;
      constant: boolean;
      value: GameExpression | null;
      line: number;
      column: number;
    }
  | {
      kind: "assign";
      name: string;
      operator: "=" | "+=" | "-=" | "*=" | "/=" | "%=";
      value: GameExpression;
      line: number;
      column: number;
    }
  | {
      kind: "for";
      init: GameStatement | null;
      test: GameExpression | null;
      update: GameStatement | null;
      body: GameStatement[];
      line: number;
      column: number;
    }
  | {
      kind: "while";
      test: GameExpression;
      body: GameStatement[];
      line: number;
      column: number;
    };

export type GameFunction = {
  name: string;
  params: string[];
  body: GameStatement[];
  line: number;
  column: number;
};

export type GameProgram = {
  statements: GameStatement[];
  functions: GameFunction[];
  commandCount: number;
};

export type GameKind = "treasure" | "robot" | "wizard" | "warrior" | "platformer";

export type GamePatrolConfig = {
  /** Waypoints as "x,y" tile coordinates, walked in a loop. */
  path: string[];
  label?: string;
};

export type GameEnemyType = "drone" | "turret" | "boss";

export type GameEnemyConfig = {
  id?: string;
  type: GameEnemyType;
  x: number;
  y: number;
  hp?: number;
};

export type GamePlatformerEnemyType = "slime" | "bat" | "knight" | "boss";

export type GamePlatformerEnemyConfig = {
  id?: string;
  type: GamePlatformerEnemyType;
  x: number;
  y: number;
  patrol?: number[];
  hp?: number;
};

export type GameMapConfig = {
  grid: string[];
  patrols?: GamePatrolConfig[];
  enemies?: GameEnemyConfig[];
  health?: number;
  lives?: number;
  weaponDamage?: number;
  // Legends of Code platformer fields.
  platformerEnemies?: GamePlatformerEnemyConfig[];
  tileSize?: number;
  theme?: string;
  timeLimitMs?: number;
  spawn?: { x: number; y: number };
  exit?: { x: number; y: number };
  checkpoint?: { x: number; y: number };
};

export type GameObjectives = {
  coins: number;
  key: boolean;
  gate: boolean;
  chest: boolean;
  exit: boolean;
  // Robot Rescue, Function Quest and Code Warriors objectives.
  cores?: number;
  switches?: number;
  plates?: number;
  rescue?: number;
  guardians?: number;
  npcs?: number;
  enemies?: number;
};

export type SimulationStatus =
  | "ok"
  | "blocked"
  | "collected"
  | "opened"
  | "complete"
  | "ignored";

export type SimulationLogEntry = {
  action: GameActionName;
  status: SimulationStatus;
  message: string;
};

export type WarriorEnemyFrame = {
  id: string;
  type: GameEnemyType;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  alive: boolean;
};

export type WarriorFrame = {
  position: { x: number; y: number };
  facing: "up" | "down" | "left" | "right";
  health: number;
  lives: number;
  enemies: WarriorEnemyFrame[];
  shot?: {
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    hit: boolean;
  };
  enemyShots?: { fromX: number; fromY: number; toX: number; toY: number }[];
  playerHit?: boolean;
  collected?: { x: number; y: number }[];
  chestOpened?: { x: number; y: number };
  completed?: boolean;
};

export type SimulationResult = {
  kind: GameKind;
  completed: boolean;
  coinsCollected: number;
  totalCoins: number;
  hasKey: boolean;
  gateOpen: boolean;
  chestOpened: boolean;
  exitReached: boolean;
  steps: number;
  score: number;
  message: string;
  log: SimulationLogEntry[];
  finalPosition: { x: number; y: number };
  executedActions: GameAction[];
  // Game-specific state (other games keep the defaults).
  switchesActivated: number;
  platesPressed: number;
  rescued: number;
  guardiansBanished: number;
  npcsTalked: number;
  securityOff: boolean;
  caught: boolean;
  enemiesDefeated: number;
  playerHealth: number;
  livesLeft: number;
  damageTaken: number;
  frames?: WarriorFrame[];
};

export type PlatformerSample = {
  t: number;
  x: number;
  y: number;
  vy: number;
  grounded: boolean;
};

export type PlatformerHit = {
  enemyId: string;
  t: number;
  x: number;
  y: number;
  damage?: number;
};

export type PlatformerTranscript = {
  durationMs: number;
  samples: PlatformerSample[];
  coins: { id: string; t: number }[];
  hits: PlatformerHit[];
  checkpointAt?: number | null;
  exitAt?: number | null;
  deathCount?: number;
  damageTaken?: number;
  abilitiesUsed?: string[];
  respawns?: number[];
};

export type PlayLevelBody = {
  code: string;
  transcript?: PlatformerTranscript;
};
