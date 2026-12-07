export type Difficulty = "EASY" | "MEDIUM" | "HARD" | "EXPERT"; // match your Prisma enum

export type Language = "python" | "javascript" | "cpp" | "java";

export type Problem = {
  id: string;
  number: number | null;
  title: string;
  slug: string;
  description: string;
  difficulty: Difficulty;
  topic: string | null;
  points: number;
  timeLimit: number;
  memoryLimit: number;
  createdAt: string;
  isSolved?: boolean;
};

export type ProblemsMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type ProblemsData = {
  meta: ProblemsMeta;
  topics: string[];
  problems: Problem[];
};

export type ProblemsResponse = {
  success?: boolean;
  message?: string;
  data: ProblemsData;
};

export type ProblemsSearchParams = {
  search?: string;
  difficulty?: string;
  topic?: string;
  sortBy?: string;
  sortOrder?: string;
  page?: string;
  limit?: string;
};

export type ProblemAuthor = {
  id: string;
  name: string;
  imageUrl: string;
};

export type PublicTestCase = {
  id: string;
  input: string;
  expectedOutput: string;
  order: number;
  explanation: string | null;
};

export type ProblemDetail = Problem & {
  updatedAt: string;
  author: ProblemAuthor;
  inputFormat: string | null;
  outputFormat: string | null;
  constraints: string | null;
  hints: string[];
  starterCode: Partial<Record<Language, string>> | null;
  supportedLanguages: Language[];
  testCases: PublicTestCase[];
  isSolved: boolean;
};

export type SubmissionStatus =
  | "PENDING"
  | "QUEUED"
  | "PROCESSING"
  | "ACCEPTED"
  | "WRONG_ANSWER"
  | "TIME_LIMIT_EXCEEDED"
  | "MEMORY_LIMIT_EXCEEDED"
  | "COMPILATION_ERROR"
  | "RUNTIME_ERROR"
  | "INTERNAL_ERROR";

export type TestCaseResult = {
  order: number;
  isPublic: boolean;
  input?: string;
  expectedOutput?: string;
  actualOutput: string;
  passed: boolean;
  status: SubmissionStatus;
  time: number | null;
  memory: number | null;
  stderr: string;
  compileOutput: string;
};

export type RunResult = {
  problemId: string;
  verdict: SubmissionStatus;
  passed: number;
  total: number;
  time: number | null;
  memory: number | null;
  message: string;
  results: TestCaseResult[];
};

export type CustomRunResult = {
  problemId: string;
  status: SubmissionStatus;
  statusDescription: string;
  output: string;
  stderr: string;
  compileOutput: string;
  message: string;
  time: number | null;
  memory: number | null;
};

export type SubmissionSummary = {
  id: string;
  status: SubmissionStatus;
  language: string;
  passedTestCases: number;
  totalTestCases: number;
  time: number | null;
  memory: number | null;
  message: string | null;
  score: number | null;
  createdAt: string;
  problem?: {
    id: string;
    number: number | null;
    title: string;
    slug: string;
    difficulty: Difficulty;
  };
};

export type SubmitResult = SubmissionSummary & {
  verdict: SubmissionStatus;
  passed: number;
  total: number;
  results: TestCaseResult[];
};

export type SubmissionDetail = SubmissionSummary & {
  code: string;
};

export type SubmissionsData = {
  meta: ProblemsMeta;
  submissions: SubmissionSummary[];
};

export type ProblemProgress = {
  problem: {
    id: string;
    number: number | null;
    title: string;
    slug: string;
    difficulty: Difficulty;
    topic: string | null;
  };
  solved: boolean;
  attempts: number;
  solvedAt: string | null;
  lastAttemptAt: string | null;
};

export type UserProgress = {
  totals: {
    solved: number;
    attempts: number;
    totalPublished: number;
    completion: number;
  };
  solvedProblemIds: string[];
  problems: ProblemProgress[];
};

export type ProblemDetailResponse = {
  success?: boolean;
  message?: string;
  data: ProblemDetail;
};

export type RankingEntry = {
  rank: number;
  userId: string;
  name: string;
  imageUrl: string;
  solvedCount: number;
  lastSolvedAt: string;
};

export type RankingsData = {
  rankings: RankingEntry[];
  totalParticipants: number;
};

export type RankingsResponse = {
  success?: boolean;
  message?: string;
  data: RankingsData;
};

export type UserRole = "SUPER_ADMIN" | "ADMIN" | "KIDS";
export type UserStatus = "ACTIVE" | "BLOCKED" | "DELETED";
export type AuthProvider = "CREDENTIAL" | "GOOGLE";

export type KidsProfile = {
  id: string;
  userId: string;
  name: string;
  email: string;
  profilePhoto: string | null;
  contactNumber: string | null;
  address: string | null;
  isDeleted: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  googleId: string | null;
  authProvider: AuthProvider;
  emailVerified: boolean;
  role: UserRole;
  status: UserStatus;
  needPasswordChange: boolean;
  imageUrl: string;
  imagePublicId: string;
  isDeleted: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  kids: KidsProfile | null;
};

export type GetMeResponse =
  | {
      success: true;
      statusCode?: number;
      message: string;
      data: UserProfile;
    }
  | {
      success: false;
      statusCode?: number;
      message: string;
      data?: undefined;
    };

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
};

export type AdminProblem = {
  id: string;
  number: number | null;
  title: string;
  slug: string;
  description: string;
  difficulty: Difficulty;
  topic: string | null;
  points: number;
  timeLimit: number;
  memoryLimit: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  author: {
    id: string;
    name: string;
    email: string;
  };
  _count?: {
    submissions: number;
    testCases: number;
  };
};

export type AdminProblemTestCase = {
  id: string;
  input: string;
  expectedOutput: string;
  isPublic: boolean;
  order: number;
  explanation: string | null;
};

export type AdminProblemDetail = AdminProblem & {
  inputFormat: string | null;
  outputFormat: string | null;
  constraints: string | null;
  hints: string[];
  starterCode: Partial<Record<Language, string>> | null;
  supportedLanguages: Language[];
  testCases: AdminProblemTestCase[];
};

export type AdminStats = {
  totals: {
    users: number;
    kids: number;
    admins: number;
    superAdmins: number;
    problems: number;
  };
  roles: { label: string; value: number }[];
  statuses: {
    active: number;
    blocked: number;
    deleted: number;
  };
  registrations: { label: string; count: number }[];
};

export type AdminTestCasePayload = {
  input: string;
  expectedOutput: string;
  isPublic?: boolean;
  explanation?: string;
  order?: number;
};

export type CreateProblemPayload = {
  title: string;
  description: string;
  difficulty: Difficulty;
  points?: number;
  number?: number;
  topic?: string;
  inputFormat?: string;
  outputFormat?: string;
  constraints?: string;
  hints?: string[];
  starterCode?: Partial<Record<Language, string>>;
  supportedLanguages?: Language[];
  timeLimit?: number;
  memoryLimit?: number;
  isPublished?: boolean;
  testCases?: AdminTestCasePayload[];
};

export type UpdateProblemPayload = Partial<CreateProblemPayload>;

export type AdminPaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type AdminUsersQuery = {
  search?: string;
  role?: string;
  status?: string;
  page?: string;
  limit?: string;
};

export type AdminProblemsQuery = {
  search?: string;
  difficulty?: string;
  published?: string;
  page?: string;
  limit?: string;
};

export type AdminUsersData = {
  users: AdminUser[];
  meta: AdminPaginationMeta;
};

export type AdminProblemsData = {
  problems: AdminProblem[];
  meta: AdminPaginationMeta;
};
export type GameActionName =
  | "moveForward"
  | "moveBackward"
  | "moveLeft"
  | "moveRight"
  | "moveUp"
  | "moveDown"
  | "collectCoin"
  | "collectCoins"
  | "collectKey"
  | "openGate"
  | "openChest"
  | "collectCore"
  | "activateSwitch"
  | "rescueRobot"
  | "banishGuardian"
  | "talkToNpc"
  | "shoot"
  | "jump"
  | "attack"
  | "useAbility"
  | "wait";

export type GameSensorName =
  | "isPathClear"
  | "isWallAhead"
  | "isLaserAhead"
  | "isDoorAhead"
  | "isSwitchNearby"
  | "onPressurePlate"
  | "canRescue"
  | "isSentryAhead"
  | "isGuardianNearby"
  | "isNpcNearby"
  | "isGateNearby"
  | "isEnemyAhead"
  | "isGrounded"
  | "hasKey"
  | "coresNearby"
  | "rescuedNearby"
  | "coinsNearby"
  | "enemiesNearby"
  | "enemyCount"
  | "enemyHealthAhead"
  | "playerHealth"
  | "livesLeft";

export type GameKind =
  | "treasure"
  | "robot"
  | "wizard"
  | "warrior"
  | "platformer";

export type GamePatrol = {
  path: string[];
  label?: string;
};

export type GameObjectives = {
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

export type GameLevelSummary = {
  id: string;
  order: number;
  slug: string;
  title: string;
  xpReward: number;
};

export type GameLevelLink = {
  slug: string;
  title: string;
  order: number;
};

export type GameCard = {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  coverIcon: string;
  kind: GameKind;
  totalLevels: number;
  completedLevels: number;
  earnedXp: number;
  bestScore: number;
  isStarted: boolean;
  levels: GameLevelSummary[];
};

export type GamesData = {
  games: GameCard[];
};

export type GameProgress = {
  levelId: string;
  completed: boolean;
  attempts: number;
  coinsCollected: number;
  xpEarned: number;
  bestScore: number;
  bestSteps: number | null;
  completedAt: string | null;
  lastPlayedAt: string | null;
};

export type GameDetailLevel = {
  id: string;
  order: number;
  slug: string;
  title: string;
  summary: string;
  mission: string;
  hints: string[];
  objectives: GameObjectives;
  commands: string[];
  starterCode: string;
  commandLimit: number;
  xpReward: number;
  coinPoints: number;
  clearBonus: number;
  unlocked: boolean;
  completed: boolean;
  attempts: number;
  coinsCollected: number;
  xpEarned: number;
  bestScore: number;
  bestSteps: number | null;
  progress: GameProgress | null;
};

export type GameDetail = {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  coverIcon: string;
  kind: GameKind;
  createdAt: string;
  levels: GameDetailLevel[];
  totalLevels: number;
  completedLevels: number;
  isAuthenticated: boolean;
};

export type GameLevelDetail = {
  id: string;
  gameId: string;
  order: number;
  slug: string;
  title: string;
  summary: string;
  mission: string;
  /**
   * Not part of the level payload. The API exposes hints through
   * `POST /games/:slug/levels/:levelId/hints`, but the game UI no longer
   * renders them, so this stays optional.
   */
  hints?: string[];
  map: {
    grid: string[];
    patrols?: GamePatrol[];
    enemies?: GameEnemyConfig[];
    health?: number;
    lives?: number;
    weaponDamage?: number;
    platformerEnemies?: GamePlatformerEnemyConfig[];
    tileSize?: number;
    theme?: string;
    timeLimitMs?: number;
    spawn?: { x: number; y: number };
    exit?: { x: number; y: number };
    checkpoint?: { x: number; y: number };
  };
  objectives: GameObjectives;
  commands: string[];
  starterCode: string;
  commandLimit: number;
  xpReward: number;
  coinPoints: number;
  clearBonus: number;
  kind: GameKind;
  game: { slug: string; title: string; kind: GameKind };
  totalLevels: number;
  progress: GameProgress | null;
  nextLevel: GameLevelLink | null;
  isAuthenticated: boolean;
};

export type GameAction = {
  name: GameActionName;
  line: number;
  column: number;
};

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

export type GameNumberSensorName =
  | "coresNearby"
  | "rescuedNearby"
  | "coinsNearby"
  | "enemiesNearby"
  | "enemyCount"
  | "enemyHealthAhead"
  | "playerHealth"
  | "livesLeft";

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
  | {
      kind: "call";
      name: string;
      args: GameExpression[];
      line: number;
      column: number;
    }
  | {
      kind: "return";
      value: GameExpression | null;
      line: number;
      column: number;
    }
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

export type PlatformerHudState = {
  health: number;
  maxHealth: number;
  lives: number;
  maxLives: number;
  coins: number;
  totalCoins: number;
  kills: number;
  totalEnemies: number;
  checkpoint: boolean;
  completed: boolean;
  elapsedMs: number;
  message: string;
  bossHealth: number;
  bossMaxHealth: number;
  grounded: boolean;
  wallAhead: boolean;
  enemiesNearby: number;
  coinsNearby: number;
};

export type SimulationLogEntry = {
  action: GameActionName;
  status: "ok" | "blocked" | "collected" | "opened" | "complete" | "ignored";
  message: string;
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
  executedActions?: GameAction[];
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

export type CompileLevelResult = {
  program: GameProgram;
  commands: string[];
  commandLimit: number;
};

export type PlayLevelResult = {
  actions: GameAction[];
  result: SimulationResult;
  progress: GameProgress | null;
  rewards: {
    xp: number;
    coins?: number;
    noHintBonus?: number;
    hintUsed?: boolean;
    firstClear: boolean;
    saved: boolean;
  };
  persisted: boolean;
  nextLevel: GameLevelLink | null;
  nextLevelUnlocked: boolean;
};
