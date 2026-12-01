import Phaser from "phaser";

import type {
  GameLevelDetail,
  GamePlatformerEnemyConfig,
  GamePlatformerEnemyType,
  PlatformerHit,
  PlatformerHudState,
  PlatformerSample,
  PlatformerTranscript,
} from "@/utils/types";

type Callbacks = {
  onState: (state: PlatformerHudState) => void;
  onComplete: (transcript: PlatformerTranscript) => void;
  onMessage: (message: string) => void;
};

type Enemy = {
  id: string;
  type: GamePlatformerEnemyType;
  hp: number;
  maxHp: number;
  sprite: Phaser.Physics.Arcade.Sprite;
  bar: Phaser.GameObjects.Graphics;
  minX: number;
  maxX: number;
  baseY: number;
  homeX: number;
  homeY: number;
  alive: boolean;
  nextChargeAt: number;
  chargingUntil: number;
};

const ENEMY_HP: Record<GamePlatformerEnemyType, number> = {
  slime: 2,
  bat: 2,
  knight: 3,
  boss: 6,
};

const DEFAULT_TILE = 40;
const PLAYER_SPEED = 260;
const JUMP_SPEED = 730;
const DOUBLE_JUMP_SPEED = 650;
const WALL_JUMP_SPEED = 690;
const GRAVITY = 1750;
const SAMPLE_MS = 100;

export class PlatformerScene extends Phaser.Scene {
  private level: GameLevelDetail;
  private callbacks: Callbacks;

  private tile = DEFAULT_TILE;
  private grid: string[] = [];
  private worldWidth = 0;
  private worldHeight = 0;
  private spawnPoint = { x: 0, y: 0 };
  private respawnPoint = { x: 0, y: 0 };
  private checkpointPoint: { x: number; y: number } | null = null;
  private exitPoint: { x: number; y: number } | null = null;

  private player!: Phaser.Physics.Arcade.Sprite;
  private solids!: Phaser.Physics.Arcade.StaticGroup;
  private cursorKeys!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keyS!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;
  private keyJ!: Phaser.Input.Keyboard.Key;
  private keyK!: Phaser.Input.Keyboard.Key;

  private enemies: Enemy[] = [];
  private coins: Phaser.Physics.Arcade.StaticGroup | null = null;
  private coinCount = 0;
  private totalCoins = 0;
  private health = 8;
  private maxHealth = 8;
  private lives = 3;
  private maxLives = 3;
  private kills = 0;
  private totalEnemies = 0;
  private boss: Enemy | null = null;

  private facing: 1 | -1 = 1;
  private jumpsUsed = 0;
  private coyoteUntil = 0;
  private invulnUntil = 0;
  private attackReadyAt = 0;
  private abilityReadyAt = 0;
  private autoDir: 1 | -1 | 0 = 0;
  private autoUntil = 0;
  private checkpointReached = false;
  private completed = false;
  private dead = false;
  private gameOver = false;
  private paused = false;

  private simTime = 0;
  private lastSampleAt = -SAMPLE_MS;
  private samples: PlatformerSample[] = [];
  private hits: PlatformerHit[] = [];
  private collectedCoins: { id: string; t: number }[] = [];
  private respawns: number[] = [];
  private damageTaken = 0;
  private deathCount = 0;
  private checkpointAt: number | null = null;
  private exitAt: number | null = null;
  private abilitiesUsed: string[] = [];
  private lastStateAt = 0;
  private lastMessage = "";
  private messageCooldownUntil = 0;
  private obstacles!: Phaser.Physics.Arcade.StaticGroup;

  constructor(level: GameLevelDetail, callbacks: Callbacks) {
    super("PlatformerScene");
    this.level = level;
    this.callbacks = callbacks;
  }

  create() {
    this.physics.resume();
    this.tile = this.level.map.tileSize ?? DEFAULT_TILE;
    this.grid = this.level.map.grid;
    this.worldWidth = Math.max(...this.grid.map((row) => row.length)) * this.tile;
    this.worldHeight = this.grid.length * this.tile;

    this.resetRunState();
    this.buildTextures();
    this.buildAnimations();
    this.drawBackground();

    this.physics.world.setBounds(0, 0, this.worldWidth, this.worldHeight);
    this.physics.world.gravity.y = GRAVITY;

    this.solids = this.physics.add.staticGroup();
    this.obstacles = this.physics.add.staticGroup();
    this.buildWorld();

    this.buildPlayer();
    this.buildEntities();
    this.setupInput();

    this.cameras.main.setBounds(0, 0, this.worldWidth, this.worldHeight);
    this.cameras.main.setBackgroundColor("#101b2d");
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setDeadzone(140, 90);
    this.cameras.main.roundPixels = true;

    this.pushSample();
    this.pushState("Explore the Lost Kingdom.", true);
  }

  private resetRunState() {
    this.enemies = [];
    this.coins = null;
    this.coinCount = 0;
    this.totalCoins = 0;
    this.maxHealth = this.level.map.health ?? 8;
    this.health = this.maxHealth;
    this.maxLives = this.level.map.lives ?? 3;
    this.lives = this.maxLives;
    this.kills = 0;
    this.totalEnemies = this.level.map.platformerEnemies?.length ?? 0;
    this.boss = null;
    this.facing = 1;
    this.jumpsUsed = 0;
    this.coyoteUntil = 0;
    this.invulnUntil = 0;
    this.attackReadyAt = 0;
    this.abilityReadyAt = 0;
    this.autoDir = 0;
    this.autoUntil = 0;
    this.checkpointReached = false;
    this.completed = false;
    this.dead = false;
    this.gameOver = false;
    this.paused = false;
    this.simTime = 0;
    this.lastSampleAt = -SAMPLE_MS;
    this.samples = [];
    this.hits = [];
    this.collectedCoins = [];
    this.respawns = [];
    this.damageTaken = 0;
    this.deathCount = 0;
    this.checkpointAt = null;
    this.exitAt = null;
    this.abilitiesUsed = [];
    this.lastStateAt = 0;
    this.lastMessage = "";
    this.messageCooldownUntil = 0;
  }

  private buildWorld() {
    let spawnTile: { x: number; y: number } | null = null;
    let checkpointTile: { x: number; y: number } | null = null;
    let exitTile: { x: number; y: number } | null = null;
    const coinSpots: { id: string; x: number; y: number }[] = [];
    const potionSpots: { x: number; y: number }[] = [];

    for (let y = 0; y < this.grid.length; y += 1) {
      const row = this.grid[y] ?? "";

      for (let x = 0; x < row.length; x += 1) {
        const cell = row[x];

        if (cell === "#" || cell === "=") {
          const exposed = y === 0 || (this.grid[y - 1]?.[x] ?? ".") !== "#";
          const sprite = this.solids.create(
            x * this.tile + this.tile / 2,
            y * this.tile + this.tile / 2,
            exposed ? "ground-tile" : "stone-tile"
          ) as Phaser.Physics.Arcade.Image;
          sprite.setDepth(3);
          sprite.refreshBody();
        }

        if (cell === "S") spawnTile = { x, y };
        if (cell === "P") checkpointTile = { x, y };
        if (cell === "X") exitTile = { x, y };
        if (cell === "C") coinSpots.push({ id: `${x},${y}`, x, y });
        if (cell === "H") potionSpots.push({ x, y });
      }
    }

    const spawn = this.level.map.spawn ?? spawnTile ?? { x: 2, y: 2 };
    const checkpoint =
      this.level.map.checkpoint ?? checkpointTile ?? null;
    const exit = this.level.map.exit ?? exitTile ?? null;

    this.spawnPoint = {
      x: (spawn.x + 0.5) * this.tile,
      y: (spawn.y + 1) * this.tile,
    };
    this.respawnPoint = { ...this.spawnPoint };

    if (checkpoint) {
      this.checkpointPoint = {
        x: (checkpoint.x + 0.5) * this.tile,
        y: (checkpoint.y + 1) * this.tile,
      };

      const flag = this.add.image(
        this.checkpointPoint.x,
        this.checkpointPoint.y - 22,
        "checkpoint-off"
      );
      flag.setDepth(6);
      flag.setData("checkpoint", true);

      const zone = this.add.zone(
        this.checkpointPoint.x,
        this.checkpointPoint.y - 30,
        this.tile * 1.4,
        this.tile * 2
      );
      this.physics.add.existing(zone, true);
      this.checkpointZone = zone;
      this.checkpointSprite = flag;
    }

    if (exit) {
      this.exitPoint = {
        x: (exit.x + 0.5) * this.tile,
        y: (exit.y + 1) * this.tile,
      };

      const portal = this.add.image(
        this.exitPoint.x,
        this.exitPoint.y - 34,
        "portal"
      );
      portal.setDepth(5);
      this.tweens.add({
        targets: portal,
        alpha: { from: 0.82, to: 1 },
        scale: { from: 0.96, to: 1.06 },
        duration: 1100,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
      this.exitSprite = portal;
    }

    this.coins = this.physics.add.staticGroup();
    this.totalCoins = coinSpots.length;

    for (const spot of coinSpots) {
      const coin = this.coins.create(
        spot.x * this.tile + this.tile / 2,
        spot.y * this.tile + this.tile / 2,
        "coin"
      ) as Phaser.Physics.Arcade.Image;
      coin.setDepth(6);
      coin.setData("coinId", spot.id);
      coin.refreshBody();
      this.tweens.add({
        targets: coin,
        scaleX: { from: 1, to: 0.35 },
        duration: 700,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
        delay: (spot.x * 37) % 500,
      });
    }

    this.potionGroup = this.physics.add.staticGroup();
    for (const spot of potionSpots) {
      const potion = this.potionGroup.create(
        spot.x * this.tile + this.tile / 2,
        spot.y * this.tile + this.tile / 2,
        "potion"
      ) as Phaser.Physics.Arcade.Image;
      potion.setDepth(6);
      potion.setData("potion", true);
      potion.refreshBody();
    }
  }

  private checkpointZone: Phaser.GameObjects.Zone | null = null;
  private checkpointSprite: Phaser.GameObjects.Image | null = null;
  private exitSprite: Phaser.GameObjects.Image | null = null;
  private potionGroup: Phaser.Physics.Arcade.StaticGroup | null = null;

  private buildPlayer() {
    const y = this.spawnPoint.y - 22;
    this.player = this.physics.add.sprite(this.spawnPoint.x, y, "hero-idle");
    this.player.setDepth(10);
    this.player.setCollideWorldBounds(true);
    this.player.setMaxVelocity(PLAYER_SPEED + 40, 980);
    this.player.setDragX(1700);
    this.player.setSize(20, 40);
    this.player.setOffset(6, 2);
    this.player.play("hero-idle");
    this.physics.add.collider(this.player, this.solids);
  }

  private buildEntities() {
    this.enemies = [];
    const configs = this.level.map.platformerEnemies ?? [];

    configs.forEach((config, index) => {
      const enemy = this.createEnemy(config, index);
      this.enemies.push(enemy);
      if (enemy.type === "boss") this.boss = enemy;
    });

    if (this.coins) {
      this.physics.add.overlap(this.player, this.coins, (_player, coin) => {
        const sprite = coin as Phaser.Physics.Arcade.Image;
        if (!sprite.active) return;
        this.collectCoin(sprite);
      });
    }

    if (this.potionGroup) {
      this.physics.add.overlap(this.player, this.potionGroup, (_player, item) => {
        const potion = item as Phaser.Physics.Arcade.Image;
        if (!potion.active) return;
        potion.destroy();
        this.health = Math.min(this.maxHealth, this.health + 2);
        this.pushState("A healing spring restores 2 hearts.", true);
      });
    }

    if (this.checkpointZone) {
      this.physics.add.overlap(this.player, this.checkpointZone, () => {
        this.reachCheckpoint();
      });
    }

    if (this.exitPoint) {
      const exitZone = this.add.zone(
        this.exitPoint.x,
        this.exitPoint.y - 40,
        this.tile * 1.2,
        this.tile * 1.8
      );
      this.physics.add.existing(exitZone, true);
      this.physics.add.overlap(this.player, exitZone, () => {
        this.tryFinish();
      });
    }
  }

  private createEnemy(
    config: GamePlatformerEnemyConfig,
    index: number
  ): Enemy {
    const type = config.type;
    const id = config.id ?? `${type}-${index + 1}`;
    const texture =
      type === "slime"
        ? "enemy-slime"
        : type === "bat"
          ? "enemy-bat"
          : type === "knight"
            ? "enemy-knight"
            : "enemy-boss";
    const centerX = (config.x + 0.5) * this.tile;
    const bodyHeight = type === "boss" ? 60 : type === "bat" ? 22 : 34;
    const centerY =
      type === "bat"
        ? (config.y + 0.5) * this.tile
        : (config.y + 1) * this.tile - bodyHeight / 2;

    const sprite = this.physics.add.sprite(centerX, centerY, texture);
    sprite.setDepth(8);
    sprite.setCollideWorldBounds(true);

    if (type === "bat") {
      sprite.body?.setAllowGravity(false);
      sprite.setSize(26, 16);
    } else if (type === "boss") {
      sprite.setSize(44, 58);
      sprite.setOffset(6, 6);
    } else {
      sprite.setSize(24, 30);
      sprite.setOffset(4, 4);
    }

    if (type !== "bat") {
      this.physics.add.collider(sprite, this.solids);
    }

    const patrol = config.patrol;
    const minX = patrol ? patrol[0] * this.tile : centerX - this.tile * 3;
    const maxX = patrol
      ? patrol[1] * this.tile
      : centerX + this.tile * 3;

    const bar = this.add.graphics();
    bar.setDepth(11);

    const enemy: Enemy = {
      id,
      type,
      hp: config.hp ?? ENEMY_HP[type],
      maxHp: config.hp ?? ENEMY_HP[type],
      sprite,
      bar,
      minX,
      maxX,
      baseY: centerY,
      homeX: centerX,
      homeY: centerY,
      alive: true,
      nextChargeAt: 2200,
      chargingUntil: 0,
    };

    sprite.setData("enemyId", id);
    this.physics.add.overlap(this.player, sprite, () => {
      this.hurtPlayer(enemy);
    });

    return enemy;
  }

  private setupInput() {
    const keyboard = this.input.keyboard;
    if (!keyboard) return;

    this.cursorKeys = keyboard.createCursorKeys();
    this.keyA = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyW = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keyS = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    this.keySpace = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyJ = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.J);
    this.keyK = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.K);
  }

  private buildAnimations() {
    if (this.anims.exists("hero-run")) return;

    this.anims.create({
      key: "hero-idle",
      frames: [{ key: "hero-idle" }],
      frameRate: 1,
      repeat: -1,
    });
    this.anims.create({
      key: "hero-run",
      frames: [{ key: "hero-run-0" }, { key: "hero-run-1" }],
      frameRate: 9,
      repeat: -1,
    });
    this.anims.create({
      key: "hero-jump",
      frames: [{ key: "hero-jump" }],
      frameRate: 1,
      repeat: 0,
    });
  }

  private buildTextures() {
    if (this.textures.exists("hero-idle")) {
      this.ensureCheckpointTextures();
      return;
    }

    const g = this.make.graphics({ x: 0, y: 0 }, false);

    g.clear();
    // Hero idle.
    g.fillStyle(0x1b2a4a, 1);
    g.fillRect(8, 13, 17, 24);
    g.fillStyle(0x2e6f95, 1);
    g.fillRect(10, 14, 13, 20);
    g.fillStyle(0x9ad7d0, 1);
    g.fillRect(12, 16, 9, 4);
    g.fillStyle(0xf2c49b, 1);
    g.fillRect(10, 5, 12, 10);
    g.fillStyle(0x5a3525, 1);
    g.fillRect(9, 3, 14, 5);
    g.fillRect(9, 8, 3, 4);
    g.fillStyle(0x18202e, 1);
    g.fillRect(18, 9, 2, 2);
    g.fillStyle(0x25334d, 1);
    g.fillRect(10, 32, 5, 9);
    g.fillRect(18, 32, 5, 9);
    g.fillStyle(0x3d2a21, 1);
    g.fillRect(10, 39, 6, 4);
    g.fillRect(17, 39, 6, 4);
    g.fillStyle(0xcfd8e3, 1);
    g.fillRect(23, 17, 3, 15);
    g.fillStyle(0xb98a3d, 1);
    g.fillRect(22, 30, 5, 3);
    g.generateTexture("hero-idle", 32, 44);

    g.clear();
    // Run frame A.
    g.fillStyle(0x1b2a4a, 1);
    g.fillRect(7, 13, 18, 24);
    g.fillStyle(0x2e6f95, 1);
    g.fillRect(10, 14, 13, 19);
    g.fillStyle(0xf2c49b, 1);
    g.fillRect(10, 5, 12, 10);
    g.fillStyle(0x5a3525, 1);
    g.fillRect(9, 3, 14, 5);
    g.fillStyle(0x25334d, 1);
    g.fillRect(6, 31, 6, 8);
    g.fillRect(20, 32, 6, 9);
    g.fillStyle(0x3d2a21, 1);
    g.fillRect(4, 38, 8, 4);
    g.fillRect(21, 39, 8, 4);
    g.fillStyle(0xcfd8e3, 1);
    g.fillRect(23, 16, 3, 15);
    g.generateTexture("hero-run-0", 32, 44);

    g.clear();
    // Run frame B.
    g.fillStyle(0x1b2a4a, 1);
    g.fillRect(8, 13, 18, 24);
    g.fillStyle(0x2e6f95, 1);
    g.fillRect(10, 14, 13, 19);
    g.fillStyle(0xf2c49b, 1);
    g.fillRect(10, 6, 12, 10);
    g.fillStyle(0x5a3525, 1);
    g.fillRect(9, 4, 14, 5);
    g.fillStyle(0x25334d, 1);
    g.fillRect(19, 31, 6, 8);
    g.fillRect(7, 32, 6, 9);
    g.fillStyle(0x3d2a21, 1);
    g.fillRect(21, 38, 8, 4);
    g.fillRect(5, 39, 8, 4);
    g.fillStyle(0xcfd8e3, 1);
    g.fillRect(23, 16, 3, 15);
    g.generateTexture("hero-run-1", 32, 44);

    g.clear();
    // Jump frame.
    g.fillStyle(0x1b2a4a, 1);
    g.fillRect(7, 12, 18, 23);
    g.fillStyle(0x2e6f95, 1);
    g.fillRect(10, 13, 13, 18);
    g.fillStyle(0xf2c49b, 1);
    g.fillRect(10, 4, 12, 10);
    g.fillStyle(0x5a3525, 1);
    g.fillRect(9, 2, 14, 5);
    g.fillStyle(0x25334d, 1);
    g.fillRect(7, 29, 7, 8);
    g.fillRect(19, 29, 7, 8);
    g.fillStyle(0x3d2a21, 1);
    g.fillRect(5, 35, 8, 4);
    g.fillRect(19, 35, 8, 4);
    g.fillStyle(0xcfd8e3, 1);
    g.fillRect(23, 15, 3, 15);
    g.generateTexture("hero-jump", 32, 44);

    g.clear();
    // Slime.
    g.fillStyle(0x4fb36b, 1);
    g.fillEllipse(17, 16, 32, 20);
    g.fillStyle(0x2c7d4a, 1);
    g.fillRect(3, 15, 28, 8);
    g.fillStyle(0xd9ffe6, 1);
    g.fillRect(10, 11, 4, 5);
    g.fillRect(21, 11, 4, 5);
    g.fillStyle(0x14251c, 1);
    g.fillRect(11, 13, 2, 3);
    g.fillRect(22, 13, 2, 3);
    g.generateTexture("enemy-slime", 34, 26);

    g.clear();
    // Bat.
    g.fillStyle(0x4a2b5e, 1);
    g.fillTriangle(1, 12, 15, 4, 18, 16);
    g.fillTriangle(37, 12, 23, 4, 20, 16);
    g.fillStyle(0x8052a1, 1);
    g.fillEllipse(19, 13, 16, 14);
    g.fillStyle(0xf2c14e, 1);
    g.fillRect(14, 10, 3, 3);
    g.fillRect(22, 10, 3, 3);
    g.generateTexture("enemy-bat", 38, 24);

    g.clear();
    // Dark knight.
    g.fillStyle(0x3a4457, 1);
    g.fillRect(7, 12, 18, 24);
    g.fillStyle(0x7d8ba3, 1);
    g.fillRect(9, 14, 14, 10);
    g.fillStyle(0x1d2431, 1);
    g.fillRect(8, 4, 16, 11);
    g.fillRect(12, 8, 8, 3);
    g.fillStyle(0xc04545, 1);
    g.fillRect(13, 1, 6, 5);
    g.fillStyle(0xe2bb63, 1);
    g.fillRect(20, 22, 3, 14);
    g.generateTexture("enemy-knight", 32, 42);

    g.clear();
    // Mini boss.
    g.fillStyle(0x4a1420, 1);
    g.fillTriangle(2, 18, 18, 0, 22, 26);
    g.fillTriangle(58, 18, 42, 0, 38, 26);
    g.fillStyle(0x7c2230, 1);
    g.fillRect(10, 16, 40, 44);
    g.fillStyle(0x2a0c12, 1);
    g.fillRect(8, 56, 44, 8);
    g.fillStyle(0xffcf6a, 1);
    g.fillRect(18, 30, 8, 7);
    g.fillRect(34, 30, 8, 7);
    g.fillStyle(0x1a080c, 1);
    g.fillRect(20, 34, 4, 4);
    g.fillRect(36, 34, 4, 4);
    g.fillStyle(0xd9a441, 1);
    g.fillRect(16, 44, 28, 5);
    g.generateTexture("enemy-boss", 60, 66);

    g.clear();
    g.fillStyle(0xb97a1e, 1);
    g.fillCircle(9, 9, 9);
    g.fillStyle(0xf5cf55, 1);
    g.fillCircle(9, 9, 6);
    g.fillStyle(0xfff3b0, 1);
    g.fillRect(7, 5, 3, 7);
    g.generateTexture("coin", 18, 18);

    g.clear();
    g.fillStyle(0xd8e0e8, 1);
    g.fillRect(4, 2, 4, 3);
    g.fillStyle(0x8a5a37, 1);
    g.fillRect(5, 5, 3, 2);
    g.fillStyle(0xdff2ff, 1);
    g.fillRect(3, 7, 10, 9);
    g.fillStyle(0xd94b4b, 1);
    g.fillRect(4, 12, 8, 7);
    g.fillStyle(0xffffff, 0.8);
    g.fillRect(5, 8, 2, 4);
    g.generateTexture("potion", 16, 20);

    g.clear();
    g.fillStyle(0x4b3a2a, 1);
    g.fillRect(10, 4, 3, 32);
    g.fillStyle(0x7d8494, 1);
    g.fillTriangle(13, 5, 30, 12, 13, 21);
    g.fillStyle(0xd7b45d, 1);
    g.fillTriangle(13, 7, 26, 12, 13, 18);
    g.generateTexture("checkpoint-off", 32, 38);

    g.clear();
    g.fillStyle(0x4b3a2a, 1);
    g.fillRect(10, 4, 3, 32);
    g.fillStyle(0xf3d466, 1);
    g.fillTriangle(13, 5, 30, 12, 13, 21);
    g.fillStyle(0xfff6bf, 1);
    g.fillTriangle(13, 7, 25, 12, 13, 18);
    g.fillStyle(0xffe8a3, 0.35);
    g.fillCircle(14, 13, 15);
    g.generateTexture("checkpoint-on", 32, 38);

    g.clear();
    g.fillStyle(0x3c245c, 1);
    g.fillEllipse(28, 34, 48, 62);
    g.fillStyle(0x7550b5, 1);
    g.fillEllipse(28, 34, 38, 54);
    g.fillStyle(0xb48df0, 0.85);
    g.fillEllipse(28, 34, 24, 42);
    g.fillStyle(0xe8d9ff, 0.9);
    g.fillEllipse(28, 34, 9, 28);
    g.generateTexture("portal", 56, 68);

    g.clear();
    g.fillStyle(0xff7a1a, 1);
    g.fillCircle(9, 9, 8);
    g.fillStyle(0xffd35c, 1);
    g.fillCircle(9, 9, 5);
    g.fillStyle(0xfff7c9, 1);
    g.fillCircle(8, 8, 2);
    g.generateTexture("fireball", 18, 18);

    g.clear();
    g.fillStyle(0x2c2119, 1);
    g.fillRect(0, 0, 40, 40);
    g.fillStyle(0x4a3524, 1);
    g.fillRect(0, 10, 40, 30);
    g.fillStyle(0x3d7a3c, 1);
    g.fillRect(0, 0, 40, 9);
    g.fillStyle(0x5fa34e, 1);
    g.fillRect(0, 0, 40, 4);
    g.fillStyle(0x6b4a2e, 1);
    g.fillRect(6, 18, 5, 4);
    g.fillRect(24, 27, 7, 4);
    g.generateTexture("ground-tile", 40, 40);

    g.clear();
    g.fillStyle(0x363b46, 1);
    g.fillRect(0, 0, 40, 40);
    g.fillStyle(0x454b58, 1);
    g.fillRect(2, 2, 16, 16);
    g.fillRect(21, 20, 16, 16);
    g.fillStyle(0x2b3039, 1);
    g.fillRect(22, 3, 14, 14);
    g.fillRect(4, 22, 15, 14);
    g.generateTexture("stone-tile", 40, 40);

    g.destroy();
    this.ensureCheckpointTextures();
  }

  private ensureCheckpointTextures() {
    if (!this.textures.exists("checkpoint-off")) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0x4b3a2a, 1);
      g.fillRect(10, 4, 3, 32);
      g.fillStyle(0x7d8494, 1);
      g.fillTriangle(13, 5, 30, 12, 13, 21);
      g.generateTexture("checkpoint-off", 32, 38);
      g.destroy();
    }
    if (!this.textures.exists("checkpoint-on")) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0x4b3a2a, 1);
      g.fillRect(10, 4, 3, 32);
      g.fillStyle(0xf3d466, 1);
      g.fillTriangle(13, 5, 30, 12, 13, 21);
      g.generateTexture("checkpoint-on", 32, 38);
      g.destroy();
    }
  }

  private drawBackground() {
    const width = this.worldWidth;
    const height = this.worldHeight;

    this.add
      .rectangle(0, 0, width, height, 0x0d1a2b)
      .setOrigin(0)
      .setDepth(-50);
    this.add
      .rectangle(0, height * 0.18, width, height * 0.34, 0x183653)
      .setOrigin(0)
      .setDepth(-49);
    this.add
      .rectangle(0, height * 0.4, width, height * 0.3, 0x2b5368)
      .setOrigin(0)
      .setDepth(-48);

    const moon = this.add.circle(240, 110, 58, 0xf2e9c4, 0.9);
    moon.setScrollFactor(0.08).setDepth(-46);
    this.add
      .circle(240, 110, 78, 0xf2e9c4, 0.12)
      .setScrollFactor(0.08)
      .setDepth(-47);

    const far = this.add.graphics();
    far.setScrollFactor(0.2).setDepth(-40);
    far.fillStyle(0x1c3a4a, 1);
    for (let x = -200; x < width + 400; x += 280) {
      const peak = 140 + ((x / 280) % 3) * 30;
      far.fillTriangle(
        x,
        height * 0.78,
        x + 170,
        height * 0.78 - peak,
        x + 340,
        height * 0.78
      );
    }

    const near = this.add.graphics();
    near.setScrollFactor(0.45).setDepth(-30);
    near.fillStyle(0x16302f, 1);
    for (let x = -120; x < width + 300; x += 220) {
      near.fillTriangle(
        x,
        height * 0.86,
        x + 130,
        height * 0.86 - 110,
        x + 260,
        height * 0.86
      );
    }

    const trees = this.add.graphics();
    trees.setScrollFactor(0.65).setDepth(-20);
    for (let x = 40; x < width * 1.1; x += 170) {
      const base = height * 0.9;
      trees.fillStyle(0x2a1d16, 1);
      trees.fillRect(x, base - 120, 14, 120);
      trees.fillStyle(0x1d4a33, 1);
      trees.fillCircle(x + 7, base - 150, 54);
      trees.fillStyle(0x2c6744, 1);
      trees.fillCircle(x + 34, base - 126, 38);
      trees.fillCircle(x - 22, base - 132, 32);
    }
  }

  update(_time: number, delta: number) {
    if (this.completed || this.paused) return;

    const step = Math.min(delta, 50);
    this.simTime += step;

    const timeLimit = this.level.map.timeLimitMs;
    if (timeLimit && this.simTime > timeLimit && !this.gameOver) {
      this.gameOver = true;
      this.player.setVelocity(0, 0);
      this.pushState("The sun sets on the kingdom. Reset to try again.", true);
      this.callbacks.onMessage("Time is up. Reset the level to try again.");
      return;
    }

    if (!this.dead && !this.gameOver) {
      this.applyInput();
      this.updateEnemies();
    }

    this.drawEnemyBars();

    if (!this.dead && this.exitPoint) {
      const distanceToExit = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        this.exitPoint.x,
        this.exitPoint.y - 30
      );
      if (distanceToExit < 46) this.tryFinish();
    }

    if (this.simTime - this.lastSampleAt >= SAMPLE_MS) {
      this.pushSample();
    }

    if (this.simTime - this.lastStateAt >= 120) {
      this.pushState(undefined, true);
    }
  }

  private applyInput() {
    if (!this.player?.body) return;
    const body = this.player.body as Phaser.Physics.Arcade.Body;

    const left =
      this.cursorKeys?.left?.isDown || this.keyA?.isDown || false;
    const right =
      this.cursorKeys?.right?.isDown || this.keyD?.isDown || false;
    const jumpDown =
      Phaser.Input.Keyboard.JustDown(this.keySpace) ||
      Phaser.Input.Keyboard.JustDown(this.keyW) ||
      Phaser.Input.Keyboard.JustDown(this.cursorKeys?.up ?? this.keySpace);
    const jumpHeld =
      this.keySpace?.isDown ||
      this.keyW?.isDown ||
      this.cursorKeys?.up?.isDown ||
      false;

    let direction = 0;
    if (left) direction -= 1;
    if (right) direction += 1;

    if (this.autoDir && this.simTime < this.autoUntil) {
      direction = this.autoDir;
    } else if (this.autoDir) {
      this.autoDir = 0;
    }

    if (direction !== 0) {
      this.facing = direction > 0 ? 1 : -1;
      this.player.setFlipX(this.facing < 0);
    }

    const target = direction * PLAYER_SPEED;
    body.setVelocityX(Phaser.Math.Linear(body.velocity.x, target, 0.28));

    if (jumpDown) this.performJump();
    if (!jumpHeld && body.velocity.y < -250) {
      body.setVelocityY(-250);
    }

    if (Phaser.Input.Keyboard.JustDown(this.keyJ)) this.performAttack();
    if (Phaser.Input.Keyboard.JustDown(this.keyK)) {
      this.castAbility("fireball");
    }

    const grounded = body.blocked.down || body.touching.down;
    if (grounded) {
      this.jumpsUsed = 0;
      this.coyoteUntil = this.simTime + 110;
    }

    if (!grounded) {
      if (this.player.anims.currentAnim?.key !== "hero-jump") {
        this.player.play("hero-jump", true);
      }
    } else if (Math.abs(body.velocity.x) > 28) {
      if (this.player.anims.currentAnim?.key !== "hero-run") {
        this.player.play("hero-run", true);
      }
      this.player.setScale(1, 1 + Math.sin(this.simTime / 70) * 0.02);
    } else {
      if (this.player.anims.currentAnim?.key !== "hero-idle") {
        this.player.play("hero-idle", true);
      }
      this.player.setScale(1, 1);
    }
  }

  private performJump() {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const grounded = body.blocked.down || body.touching.down;

    if (grounded || this.simTime < this.coyoteUntil) {
      body.setVelocityY(-JUMP_SPEED);
      this.jumpsUsed = 1;
      this.coyoteUntil = 0;
      this.puff(this.player.x, this.player.y + 20);
      return;
    }

    if (body.blocked.left || body.blocked.right) {
      const wall = body.blocked.left ? 1 : -1;
      body.setVelocity(-wall * 300, -WALL_JUMP_SPEED);
      this.facing = wall > 0 ? 1 : -1;
      this.player.setFlipX(this.facing < 0);
      this.jumpsUsed = 1;
      this.puff(this.player.x, this.player.y + 10);
      return;
    }

    if (this.jumpsUsed < 2) {
      body.setVelocityY(-DOUBLE_JUMP_SPEED);
      this.jumpsUsed = 2;
      this.puff(this.player.x, this.player.y + 18);
    }
  }

  private puff(x: number, y: number) {
    const puff = this.add.circle(x, y, 8, 0xd9e8d2, 0.45);
    puff.setDepth(9);
    this.tweens.add({
      targets: puff,
      radius: 22,
      alpha: 0,
      duration: 260,
      onComplete: () => puff.destroy(),
    });
  }

  private updateEnemies() {
    if (!this.player?.body) return;
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;

    for (const enemy of this.enemies) {
      if (!enemy.alive || !enemy.sprite.body) continue;
      const body = enemy.sprite.body as Phaser.Physics.Arcade.Body;
      const dx = this.player.x - enemy.sprite.x;
      const dy = this.player.y - enemy.sprite.y;
      const distance = Math.hypot(dx, dy);

      if (enemy.sprite.y > this.worldHeight - this.tile) {
        enemy.sprite.setPosition(enemy.homeX, enemy.homeY);
        body.setVelocity(0, 0);
      }

      if (enemy.type === "bat") {
        const targetY = this.player.y - 18 + Math.sin(this.simTime / 360) * 10;
        const targetX =
          Math.abs(dx) < 360 && Math.abs(dy) < 240
            ? this.player.x
            : (enemy.minX + enemy.maxX) / 2 +
              Math.sin(this.simTime / 900) * (enemy.maxX - enemy.minX) / 2;
        body.setVelocity(
          Phaser.Math.Clamp((targetX - enemy.sprite.x) * 1.4, -95, 95),
          Phaser.Math.Clamp((targetY - enemy.sprite.y) * 1.5, -80, 80)
        );
        enemy.sprite.setFlipX(body.velocity.x < 0);
        continue;
      }

      let speed = 0;
      let direction: 1 | -1 = 1;

      if (enemy.type === "boss") {
        if (this.simTime > enemy.nextChargeAt) {
          enemy.chargingUntil = this.simTime + 520;
          enemy.nextChargeAt = this.simTime + 2500;
          this.cameras.main.shake(90, 0.0025);
        }
        if (distance < 460) {
          direction = dx >= 0 ? 1 : -1;
          speed = this.simTime < enemy.chargingUntil ? 245 : 95;
        } else {
          direction = enemy.sprite.x > (enemy.minX + enemy.maxX) / 2 ? -1 : 1;
          speed = 45;
        }
      } else if (enemy.type === "knight") {
        if (distance < 330) {
          direction = dx >= 0 ? 1 : -1;
          speed = 108;
        } else {
          direction = enemy.sprite.x > (enemy.minX + enemy.maxX) / 2 ? -1 : 1;
          speed = 46;
        }
      } else {
        if (distance < 260 && Math.abs(dy) < 90) {
          direction = dx >= 0 ? 1 : -1;
          speed = 76;
        } else if (enemy.sprite.x <= enemy.minX) {
          direction = 1;
          speed = 38;
        } else if (enemy.sprite.x >= enemy.maxX) {
          direction = -1;
          speed = 38;
        } else {
          direction = enemy.sprite.flipX ? -1 : 1;
          speed = 38;
        }
      }

      if (enemy.sprite.x <= enemy.minX + this.tile * 0.2) direction = 1;
      if (enemy.sprite.x >= enemy.maxX - this.tile * 0.2) direction = -1;

      if (speed > 0 && body.blocked.down) {
        const ahead = (enemy.sprite.x + direction * this.tile * 0.6) / this.tile;
        const feet = (enemy.sprite.y + 16) / this.tile;
        if (!this.solidAt(ahead, feet + 0.48)) {
          direction = direction === 1 ? -1 : 1;
        }
      }

      body.setVelocityX(direction * speed);
      if (enemy.type === "boss" && this.simTime < enemy.chargingUntil) {
        body.setVelocityY(dy < -30 ? -160 : 0);
      }
      enemy.sprite.setFlipX(direction < 0);
      if (playerBody.blocked.down) {
        // Keep the AI steady while the hero is grounded.
      }
    }
  }

  private solidAt(x: number, y: number) {
    const row = this.grid[Math.floor(y)];
    if (!row) return false;
    const cell = row[Math.floor(x)];
    return cell === "#" || cell === "=";
  }

  private drawEnemyBars() {
    if (!this.enemies.length) return;

    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      const bar = enemy.bar;
      const width = enemy.type === "boss" ? 46 : 34;
      const y = enemy.sprite.y - (enemy.type === "boss" ? 44 : 27);
      bar.clear();
      if (enemy.hp >= enemy.maxHp) continue;
      bar.fillStyle(0x0b1018, 0.8);
      bar.fillRect(enemy.sprite.x - width / 2, y, width, 5);
      bar.fillStyle(enemy.type === "boss" ? 0xff6b6b : 0x7ee787, 1);
      bar.fillRect(
        enemy.sprite.x - width / 2 + 1,
        y + 1,
        (width - 2) * Math.max(0, enemy.hp / enemy.maxHp),
        3
      );
    }
  }

  private collectCoin(coin: Phaser.Physics.Arcade.Image) {
    const id = coin.getData("coinId") as string;
    if (!id) return;
    coin.destroy();
    this.coinCount += 1;
    this.collectedCoins.push({ id, t: this.simTime });
    const sparkle = this.add.circle(coin.x, coin.y, 7, 0xffe27a, 0.8);
    sparkle.setDepth(9);
    this.tweens.add({
      targets: sparkle,
      radius: 28,
      alpha: 0,
      duration: 340,
      onComplete: () => sparkle.destroy(),
    });
    this.pushState("Coin collected.", true);
  }

  private reachCheckpoint() {
    if (this.checkpointReached || !this.checkpointPoint) return;
    this.checkpointReached = true;
    this.checkpointAt = this.simTime;
    this.respawnPoint = {
      x: this.checkpointPoint.x,
      y: this.checkpointPoint.y,
    };
    if (this.checkpointSprite) {
      this.checkpointSprite.setTexture("checkpoint-on");
      this.tweens.add({
        targets: this.checkpointSprite,
        scale: { from: 1.25, to: 1 },
        duration: 360,
        ease: "Back.easeOut",
      });
    }
    this.pushState("Checkpoint lit! The hero will return here.", true);
    this.callbacks.onMessage("Checkpoint lit!");
  }

  private hurtPlayer(enemy: Enemy) {
    if (
      this.dead ||
      this.completed ||
      this.gameOver ||
      this.simTime < this.invulnUntil
    ) {
      return;
    }

    this.health -= 1;
    this.damageTaken += 1;
    this.invulnUntil = this.simTime + 950;

    const dir = this.player.x < enemy.sprite.x ? -1 : 1;
    (this.player.body as Phaser.Physics.Arcade.Body).setVelocity(
      dir * 260,
      -250
    );

    this.player.setAlpha(0.55);
    this.tweens.add({
      targets: this.player,
      alpha: 1,
      duration: 180,
      yoyo: true,
      repeat: 2,
    });
    this.cameras.main.shake(110, 0.006);

    if (this.health <= 0) {
      this.die();
    } else {
      this.pushState("Ouch! Shield up.", true);
    }
  }

  private die() {
    this.dead = true;
    this.deathCount += 1;
    this.lives -= 1;
    this.health = 0;
    this.player.setVelocity(0, 0);
    this.player.setVisible(false);
    if (this.player.body) this.player.body.enable = false;

    if (this.lives <= 0) {
      this.gameOver = true;
      this.pushState("The hero is out of lives. Reset the level to try again.", true);
      this.callbacks.onMessage("Out of lives. Reset to try again.");
      return;
    }

    this.pushState("The hero fell! Returning to the checkpoint...", true);
    this.time.delayedCall(700, () => this.respawn());
  }

  private respawn() {
    if (this.completed) return;
    const x = this.respawnPoint.x;
    const y = this.respawnPoint.y - 22;
    this.player.enableBody(true, x, y, true, true);
    this.player.setVelocity(0, 0);
    this.player.setAlpha(1);
    this.player.setVisible(true);
    this.health = this.maxHealth;
    this.dead = false;
    this.invulnUntil = this.simTime + 1400;
    this.respawns.push(this.simTime);
    this.pushSample();
    this.pushState("Back on your feet. Keep going!", true);
  }

  private performAttack() {
    if (this.completed || this.dead) return;
    if (this.simTime < this.attackReadyAt) return;
    this.attackReadyAt = this.simTime + 320;

    const arc = this.add.arc(
      this.player.x + this.facing * 26,
      this.player.y,
      38,
      this.facing === 1 ? -70 : 110,
      this.facing === 1 ? 70 : 250,
      false,
      0xf8f1c8,
      0.55
    );
    arc.setDepth(12);
    this.tweens.add({
      targets: arc,
      alpha: 0,
      scale: 1.5,
      duration: 170,
      onComplete: () => arc.destroy(),
    });
    this.cameras.main.shake(40, 0.0015);

    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      const dx = enemy.sprite.x - this.player.x;
      const dy = enemy.sprite.y - this.player.y;
      const inFront = dx * this.facing >= -18;
      if (inFront && Math.abs(dx) <= 84 && Math.abs(dy) <= 76) {
        this.damageEnemy(enemy, 1);
      }
    }
  }

  private castAbility(name: string) {
    if (this.completed || this.dead) return;
    if (this.simTime < this.abilityReadyAt) return;

    if (name === "heal") {
      if (this.health >= this.maxHealth) return;
      this.abilityReadyAt = this.simTime + 2200;
      this.health = Math.min(this.maxHealth, this.health + 2);
      this.abilitiesUsed.push(name);
      const ring = this.add.circle(this.player.x, this.player.y, 14, 0x8ef2b3, 0.65);
      ring.setDepth(12);
      this.tweens.add({
        targets: ring,
        radius: 48,
        alpha: 0,
        duration: 420,
        onComplete: () => ring.destroy(),
      });
      this.pushState("Healing light restores 2 hearts.", true);
      return;
    }

    if (name === "dash") {
      this.abilityReadyAt = this.simTime + 1100;
      this.abilitiesUsed.push(name);
      (this.player.body as Phaser.Physics.Arcade.Body).setVelocity(
        this.facing * 520,
        -40
      );
      this.invulnUntil = this.simTime + 380;
      this.puff(this.player.x, this.player.y + 12);
      return;
    }

    this.abilityReadyAt = this.simTime + 1050;
    this.abilitiesUsed.push("fireball");

    const fireball = this.physics.add.sprite(
      this.player.x + this.facing * 22,
      this.player.y - 4,
      "fireball"
    );
    fireball.setDepth(11);
    fireball.body?.setAllowGravity(false);
    fireball.setVelocity(this.facing * 440, 0);
    fireball.setData("bornAt", this.simTime);

    this.physics.add.collider(fireball, this.solids, () => fireball.destroy());

    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      this.physics.add.overlap(fireball, enemy.sprite, () => {
        if (!fireball.active || !enemy.alive) return;
        this.damageEnemy(enemy, 2);
        fireball.destroy();
      });
    }

    this.time.delayedCall(1500, () => {
      if (fireball.active) fireball.destroy();
    });
  }

  private damageEnemy(enemy: Enemy, amount: number) {
    if (!enemy.alive || this.completed) return;

    enemy.hp -= amount;
    this.hits.push({
      enemyId: enemy.id,
      t: this.simTime,
      x: enemy.sprite.x / this.tile,
      y: (enemy.sprite.y + 14) / this.tile,
      damage: amount,
    });

    enemy.sprite.setTint(0xffffff);
    this.time.delayedCall(70, () => {
      if (enemy.alive) enemy.sprite.clearTint();
    });

    const spark = this.add.circle(
      enemy.sprite.x,
      enemy.sprite.y,
      6,
      0xffcf6a,
      0.8
    );
    spark.setDepth(12);
    this.tweens.add({
      targets: spark,
      radius: 24,
      alpha: 0,
      duration: 260,
      onComplete: () => spark.destroy(),
    });

    if (enemy.hp <= 0) {
      enemy.alive = false;
      enemy.bar.clear();
      enemy.bar.destroy();
      this.kills += 1;
      this.puff(enemy.sprite.x, enemy.sprite.y);
      this.tweens.add({
        targets: enemy.sprite,
        alpha: 0,
        y: enemy.sprite.y - 34,
        scale: 0.6,
        duration: 330,
        onComplete: () => enemy.sprite.destroy(),
      });
      this.pushState(`${enemy.id} defeated!`, true);
    }
  }

  private tryFinish() {
    if (this.completed || this.dead || this.gameOver || !this.exitPoint) return;

    const requiredCoins = this.level.objectives.coins;
    const requiredEnemies = this.level.objectives.enemies ?? 0;

    if (this.coinCount < requiredCoins) {
      if (this.simTime >= this.messageCooldownUntil) {
        this.messageCooldownUntil = this.simTime + 1800;
        this.pushState(
          `The gate needs ${requiredCoins - this.coinCount} more coin${
            requiredCoins - this.coinCount === 1 ? "" : "s"
          }.`,
          true
        );
      }
      return;
    }

    if (this.checkpointPoint && !this.checkpointReached) {
      if (this.simTime >= this.messageCooldownUntil) {
        this.messageCooldownUntil = this.simTime + 1800;
        this.pushState("Light the ancient checkpoint first.", true);
      }
      return;
    }

    if (this.kills < requiredEnemies) {
      if (this.simTime >= this.messageCooldownUntil) {
        this.messageCooldownUntil = this.simTime + 1800;
        this.pushState(
          `The gate is sealed. Defeat ${requiredEnemies - this.kills} more enem${
            requiredEnemies - this.kills === 1 ? "y" : "ies"
          }.`,
          true
        );
      }
      return;
    }

    this.completed = true;
    this.exitAt = this.simTime;
    this.player.setVelocity(0, 0);
    this.physics.pause();
    this.pushSample();
    this.pushState("The castle gate opens. Level complete!", true);
    this.callbacks.onComplete(this.buildTranscript());
  }

  private buildTranscript(): PlatformerTranscript {
    return {
      durationMs: Math.round(this.simTime),
      samples: this.samples,
      coins: this.collectedCoins,
      hits: this.hits,
      checkpointAt: this.checkpointAt,
      exitAt: this.exitAt,
      deathCount: this.deathCount,
      damageTaken: this.damageTaken,
      abilitiesUsed: this.abilitiesUsed,
      respawns: this.respawns,
    };
  }

  private pushSample() {
    if (!this.player?.body) return;
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const feetY = (this.player.y + 22) / this.tile;
    this.samples.push({
      t: Math.round(this.simTime),
      x: Number((this.player.x / this.tile).toFixed(2)),
      y: Number(feetY.toFixed(2)),
      vy: Number((body.velocity.y / this.tile).toFixed(2)),
      grounded: Boolean(body.blocked.down || body.touching.down),
    });
    this.lastSampleAt = this.simTime;
  }

  private buildHud(): PlatformerHudState {
    let enemiesNearby = 0;
    for (const enemy of this.enemies) {
      if (
        enemy.alive &&
        Phaser.Math.Distance.Between(
          enemy.sprite.x,
          enemy.sprite.y,
          this.player.x,
          this.player.y
        ) < 300
      ) {
        enemiesNearby += 1;
      }
    }

    let coinsNearby = 0;
    (this.coins?.getChildren() ?? []).forEach((child) => {
      const coin = child as Phaser.Physics.Arcade.Image;
      if (
        coin.active &&
        Phaser.Math.Distance.Between(
          coin.x,
          coin.y,
          this.player.x,
          this.player.y
        ) < 160
      ) {
        coinsNearby += 1;
      }
    });

    const body = this.player?.body as Phaser.Physics.Arcade.Body | undefined;

    return {
      health: this.health,
      maxHealth: this.maxHealth,
      lives: this.lives,
      maxLives: this.maxLives,
      coins: this.coinCount,
      totalCoins: this.totalCoins,
      kills: this.kills,
      totalEnemies: this.totalEnemies,
      checkpoint: this.checkpointReached,
      completed: this.completed,
      elapsedMs: this.simTime,
      message: this.lastMessage,
      bossHealth: this.boss?.alive ? this.boss.hp : 0,
      bossMaxHealth: this.boss?.maxHp ?? 0,
      grounded: Boolean(body?.blocked.down || body?.touching.down),
      wallAhead: Boolean(body?.blocked.left || body?.blocked.right),
      enemiesNearby,
      coinsNearby,
    };
  }

  private pushState(message?: string, force = false) {
    if (message) this.lastMessage = message;
    if (force) this.lastStateAt = this.simTime;
    this.callbacks.onState(this.buildHud());
  }

  public runAction(name: string, value?: number | string) {
    if (this.completed || this.gameOver) return;
    if (this.paused) this.setPaused(false);

    switch (name) {
      case "moveLeft":
        this.autoDir = -1;
        this.autoUntil =
          this.simTime + Math.max(1, Number(value) || 1) * 190;
        break;
      case "moveRight":
        this.autoDir = 1;
        this.autoUntil =
          this.simTime + Math.max(1, Number(value) || 1) * 190;
        break;
      case "jump":
        this.performJump();
        break;
      case "attack":
        this.performAttack();
        break;
      case "useAbility":
        this.castAbility(typeof value === "string" ? value : "fireball");
        break;
      default:
        break;
    }
    this.pushState(undefined, true);
  }

  public setPaused(value: boolean) {
    if (this.completed || this.gameOver) return;
    this.paused = value;
    if (value) {
      this.physics.pause();
      this.player?.anims?.pause();
    } else {
      this.physics.resume();
      this.player?.anims?.resume();
    }
    this.pushState(undefined, true);
  }

  public isPaused() {
    return this.paused;
  }

  public getHud() {
    return this.buildHud();
  }

  public resetLevel() {
    this.scene.restart();
  }

}
