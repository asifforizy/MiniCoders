"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import type * as PhaserTypes from "phaser";

import type {
  GameAction,
  GameEnemyConfig,
  GameKind,
  GamePatrol,
  SimulationLogEntry,
  SimulationResult,
  WarriorFrame,
} from "@/utils/types";

const TILE = 42;
const PADDING = 10;

export type GameCanvasHandle = {
  play: (actions: GameAction[], result: SimulationResult) => void;
  reset: () => void;
};

type Props = {
  grid: string[];
  patrols?: GamePatrol[];
  enemies?: GameEnemyConfig[];
  health?: number;
  lives?: number;
  theme?: GameKind;
  onPlaybackEnd?: () => void;
};

type Position = { x: number; y: number };

const neighbours: Position[] = [
  { x: 0, y: 0 },
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
];

const movement: Partial<Record<GameAction["name"], Position>> = {
  moveForward: { x: 0, y: -1 },
  moveBackward: { x: 0, y: 1 },
  moveLeft: { x: -1, y: 0 },
  moveRight: { x: 1, y: 0 },
};

const SWITCH_TILES = new Set(["1", "2", "3", "4"]);

export const GameCanvas = forwardRef<GameCanvasHandle, Props>(
  function GameCanvas(
    { grid, patrols, enemies, health, lives, theme = "treasure", onPlaybackEnd },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const sceneRef = useRef<TreasureSceneLike | null>(null);
    const pendingRef = useRef<{
      actions: GameAction[];
      result: SimulationResult;
    } | null>(null);
    const endCallbackRef = useRef(onPlaybackEnd);
    const gridRef = useRef(grid);
    const patrolsRef = useRef(patrols ?? []);
    const enemiesRef = useRef(enemies ?? []);
    const healthRef = useRef(health ?? 6);
    const livesRef = useRef(lives ?? 1);
    const themeRef = useRef<GameKind>(theme);

    endCallbackRef.current = onPlaybackEnd;
    gridRef.current = grid;
    patrolsRef.current = patrols ?? [];
    enemiesRef.current = enemies ?? [];
    healthRef.current = health ?? 6;
    livesRef.current = lives ?? 1;
    themeRef.current = theme;

    useImperativeHandle(
      ref,
      () => ({
        play(actions, result) {
          const scene = sceneRef.current;

          if (!scene) {
            pendingRef.current = { actions, result };
            return;
          }

          scene.play(actions, result);
        },
        reset() {
          pendingRef.current = null;
          sceneRef.current?.reset();
        },
      }),
      []
    );

    useEffect(() => {
      let disposed = false;
      const parent = containerRef.current;

      if (!parent) return;

      const boot = async () => {
        const PhaserLib = (await import("phaser")).default;

        if (disposed || !containerRef.current) return;

        const rows = gridRef.current.length;
        const columns = Math.max(
          ...gridRef.current.map((row) => row.length),
          1
        );

        class TreasureScene extends PhaserLib.Scene {
          private levelGrid: string[];
          private patrolConfig: GamePatrol[];
          private enemyConfig: GameEnemyConfig[];
          private baseHealth: number;
          private baseLives: number;
          private theme: GameKind;
          private cells: string[][] = [];
          private board: PhaserTypes.GameObjects.Graphics | null = null;
          private player: PhaserTypes.GameObjects.Container | null = null;
          private position: Position = { x: 0, y: 0 };
          private securityOff = false;
          private pressedPlates = new Set<string>();
          private patrolNodes: {
            sprite: PhaserTypes.GameObjects.Container;
            path: Position[];
            index: number;
          }[] = [];
          private enemySprites = new Map<
            string,
            {
              container: PhaserTypes.GameObjects.Container;
              bar: PhaserTypes.GameObjects.Graphics;
              hp: number;
            }
          >();
          private gun: PhaserTypes.GameObjects.Rectangle | null = null;
          private hud: PhaserTypes.GameObjects.Graphics | null = null;
          private hudText: PhaserTypes.GameObjects.Text | null = null;
          private hudLives: PhaserTypes.GameObjects.Text | null = null;
          private currentHealth = 0;
          private currentLives = 0;
          private running = false;
          private ready = false;
          private queued: {
            actions: GameAction[];
            result: SimulationResult;
          } | null = null;
          private timers: PhaserTypes.Time.TimerEvent[] = [];
          public onPlaybackEnd?: () => void;

          constructor(
            levelGrid: string[],
            patrolConfig: GamePatrol[],
            enemyConfig: GameEnemyConfig[],
            baseHealth: number,
            baseLives: number,
            levelTheme: GameKind
          ) {
            super("treasure-scene");
            this.levelGrid = levelGrid;
            this.patrolConfig = patrolConfig;
            this.enemyConfig = enemyConfig;
            this.baseHealth = baseHealth;
            this.baseLives = baseLives;
            this.theme = levelTheme;
          }

          preload() {
            if (this.theme === "treasure") {
              this.load.svg("hero", "/games/hero.svg", {
                width: 128,
                height: 128,
              });
            }
          }

          create() {
            this.ready = true;
            this.buildScene();

            if (this.queued) {
              const queued = this.queued;
              this.queued = null;
              this.play(queued.actions, queued.result);
            }
          }

          private buildScene() {
            this.timers.forEach((timer) => timer.remove(false));
            this.timers = [];
            this.tweens.killAll();
            this.children.removeAll(true);
            this.cells = this.levelGrid.map((row) => row.split(""));
            this.securityOff = false;
            this.pressedPlates = new Set();
            this.patrolNodes = [];

            const start = this.findTile("S") ?? { x: 1, y: 1 };
            this.position = { ...start };

            this.enemySprites = new Map();
            this.gun = null;
            this.hud = null;
            this.hudText = null;
            this.hudLives = null;
            this.currentHealth = this.baseHealth;
            this.currentLives = this.baseLives;

            this.board = this.add.graphics();
            this.board.setDepth(1);
            this.createPatrols();
            this.player = this.createPlayer();
            this.player.setDepth(10);
            this.createWarriorEnemies();
            this.drawBoard();
            this.updatePlayer(false);

            if (this.isWarrior()) {
              this.drawHealthHud();
            }
          }

          private isFactory() {
            return this.theme === "robot";
          }

          private isCastle() {
            return this.theme === "wizard";
          }

          private isWarrior() {
            return this.theme === "warrior";
          }

          private createPlayer() {
            if (this.isWarrior()) {
              return this.createWarrior();
            }

            if (this.isCastle()) {
              return this.createWizard();
            }

            if (!this.isFactory() && this.textures.exists("hero")) {
              const hero = this.add.image(0, 0, "hero");
              hero.setDisplaySize(TILE * 0.84, TILE * 0.84);

              const shadow = this.add.ellipse(
                0,
                TILE * 0.3,
                TILE * 0.5,
                TILE * 0.15,
                0x000000,
                0.35
              );

              const container = this.add.container(0, 0, [shadow, hero]);

              this.tweens.add({
                targets: hero,
                y: -2,
                duration: 900,
                yoyo: true,
                repeat: -1,
                ease: "Sine.easeInOut",
              });

              return container;
            }

            if (!this.isFactory() && !this.textures.exists("hero")) {
              return this.createForestFallback();
            }

            const shadow = this.add.ellipse(
              0,
              TILE * 0.3,
              TILE * 0.56,
              TILE * 0.16,
              0x000000,
              0.4
            );

            const body = this.add.graphics();
            body.fillStyle(0x38bdf8, 1);
            body.fillRoundedRect(-TILE * 0.28, -TILE * 0.3, TILE * 0.56, TILE * 0.5, 8);
            body.fillStyle(0x0f172a, 1);
            body.fillRoundedRect(-TILE * 0.18, -TILE * 0.18, TILE * 0.36, TILE * 0.2, 5);
            body.fillStyle(0x22d3ee, 1);
            body.fillCircle(0, -TILE * 0.08, TILE * 0.045);
            body.fillStyle(0x0284c7, 1);
            body.fillRoundedRect(-TILE * 0.32, TILE * 0.16, TILE * 0.4, TILE * 0.08, 3);
            body.fillRoundedRect(TILE * 0.02, TILE * 0.16, TILE * 0.3, TILE * 0.08, 3);
            body.lineStyle(2, 0xe0f2fe, 0.9);
            body.strokeRoundedRect(-TILE * 0.28, -TILE * 0.3, TILE * 0.56, TILE * 0.5, 8);

            const antenna = this.add.rectangle(0, -TILE * 0.4, 2, TILE * 0.14, 0x7dd3fc);
            const bulb = this.add.circle(0, -TILE * 0.48, TILE * 0.045, 0xfef08a);

            const container = this.add.container(0, 0, [
              shadow,
              body,
              antenna,
              bulb,
            ]);

            this.tweens.add({
              targets: bulb,
              alpha: 0.25,
              duration: 700,
              yoyo: true,
              repeat: -1,
              ease: "Sine.easeInOut",
            });

            return container;
          }

          private createWarrior() {
            const shadow = this.add.ellipse(
              0,
              TILE * 0.3,
              TILE * 0.6,
              TILE * 0.16,
              0x000000,
              0.4
            );

            const body = this.add.graphics();
            body.fillStyle(0x1d4ed8, 1);
            body.fillRoundedRect(-TILE * 0.24, -TILE * 0.3, TILE * 0.48, TILE * 0.48, 7);
            body.fillStyle(0x38bdf8, 1);
            body.fillRoundedRect(-TILE * 0.28, -TILE * 0.32, TILE * 0.56, TILE * 0.16, 5);
            body.fillStyle(0x0f172a, 1);
            body.fillRoundedRect(-TILE * 0.16, -TILE * 0.14, TILE * 0.32, TILE * 0.12, 4);
            body.fillStyle(0x7dd3fc, 1);
            body.fillCircle(0, -TILE * 0.08, TILE * 0.04);
            body.fillStyle(0x0f172a, 1);
            body.fillRoundedRect(-TILE * 0.22, TILE * 0.16, TILE * 0.16, TILE * 0.1, 3);
            body.fillRoundedRect(TILE * 0.06, TILE * 0.16, TILE * 0.16, TILE * 0.1, 3);
            body.lineStyle(2, 0xe0f2fe, 0.9);
            body.strokeRoundedRect(-TILE * 0.24, -TILE * 0.3, TILE * 0.48, TILE * 0.48, 7);

            const gun = this.add.rectangle(
              TILE * 0.3,
              0,
              4,
              TILE * 0.28,
              0x94a3b8
            );
            gun.setDepth(11);
            this.gun = gun;

            const container = this.add.container(0, 0, [shadow, body, gun]);

            this.tweens.add({
              targets: body,
              y: -1.5,
              duration: 820,
              yoyo: true,
              repeat: -1,
              ease: "Sine.easeInOut",
            });

            return container;
          }

          private createWarriorEnemies() {
            if (!this.isWarrior()) return;

            const defaults = { drone: 2, turret: 3, boss: 10 };

            this.enemyConfig.forEach((enemy, index) => {
              const id = enemy.id ?? `${enemy.type}-${index + 1}`;
              const hp = enemy.hp ?? defaults[enemy.type];
              const sprite = this.ensureEnemySprite(
                id,
                enemy.type,
                hp,
                hp,
                true
              );
              sprite.container.setPosition(
                this.centerX(enemy.x),
                this.centerY(enemy.y)
              );
            });
          }

          private ensureEnemySprite(
            id: string,
            type: GameEnemyConfig["type"],
            hp: number,
            maxHp: number,
            alive: boolean
          ) {
            const existing = this.enemySprites.get(id);
            if (existing) return existing;

            const container = this.add.container(0, 0);
            container.setDepth(9);

            if (type === "drone") {
              const glow = this.add.circle(0, 0, TILE * 0.3, 0xef4444, 0.18);
              const body = this.add.circle(0, 0, TILE * 0.2, 0xdc2626);
              const rim = this.add.circle(0, 0, TILE * 0.2, 0x000000, 0);
              rim.setStrokeStyle(2, 0xfca5a5, 0.9);
              const eye = this.add.rectangle(0, 0, TILE * 0.16, TILE * 0.05, 0xfef2f2);
              container.add([glow, body, rim, eye]);
            } else if (type === "turret") {
              const base = this.add.rectangle(0, 0, TILE * 0.62, TILE * 0.5, 0x7c2d12);
              base.setStrokeStyle(2, 0xf59e0b, 0.9);
              const barrel = this.add.rectangle(0, -TILE * 0.28, TILE * 0.1, TILE * 0.28, 0xb45309);
              const eye = this.add.circle(0, 0, TILE * 0.08, 0xfbbf24);
              container.add([base, barrel, eye]);
            } else {
              const glow = this.add.circle(0, 0, TILE * 0.46, 0x7e22ce, 0.2);
              const body = this.add.rectangle(0, 0, TILE * 0.62, TILE * 0.58, 0x581c87);
              body.setStrokeStyle(2, 0xc084fc, 0.9);
              const eyeLeft = this.add.circle(-TILE * 0.12, -TILE * 0.03, TILE * 0.06, 0xf87171);
              const eyeRight = this.add.circle(TILE * 0.12, -TILE * 0.03, TILE * 0.06, 0xf87171);
              const horn = this.add.triangle(
                TILE * 0.24,
                -TILE * 0.3,
                0,
                TILE * 0.18,
                TILE * 0.12,
                0,
                TILE * 0.06,
                TILE * 0.18,
                0xc084fc
              );
              container.add([glow, body, eyeLeft, eyeRight, horn]);
            }

            const bar = this.add.graphics();
            bar.setPosition(0, -TILE * 0.38);
            container.add(bar);

            this.enemySprites.set(id, { container, bar, hp });

            this.drawEnemyBar(bar, hp, maxHp);

            if (alive) {
              container.setAlpha(1);
            } else {
              container.setAlpha(0.25);
            }

            return this.enemySprites.get(id)!;
          }

          private drawEnemyBar(
            bar: PhaserTypes.GameObjects.Graphics,
            hp: number,
            maxHp: number
          ) {
            const width = TILE * 0.6;
            const ratio = maxHp > 0 ? Math.max(0, Math.min(1, hp / maxHp)) : 0;
            bar.clear();
            bar.fillStyle(0x0f172a, 0.85);
            bar.fillRoundedRect(-width / 2, 0, width, 4, 2);
            bar.fillStyle(ratio > 0.5 ? 0x22c55e : ratio > 0.25 ? 0xf59e0b : 0xef4444, 1);
            bar.fillRoundedRect(-width / 2, 0, width * ratio, 4, 2);
          }

          private drawHealthHud() {
            if (!this.hud) {
              this.hud = this.add.graphics();
              this.hud.setDepth(30);

              this.hudText = this.add.text(0, 0, "", {
                fontFamily: "monospace",
                fontSize: "11px",
                color: "#e2e8f0",
              });
              this.hudText.setDepth(31);

              this.hudLives = this.add.text(0, 0, "", {
                fontFamily: "monospace",
                fontSize: "11px",
                color: "#fda4af",
              });
              this.hudLives.setDepth(31);
            }

            const x = PADDING + 6;
            const y = PADDING + 6;
            const width = 156;
            const ratio =
              this.baseHealth > 0
                ? Math.max(0, Math.min(1, this.currentHealth / this.baseHealth))
                : 0;

            this.hud.clear();
            this.hud.fillStyle(0x020617, 0.72);
            this.hud.fillRoundedRect(x, y, width, 34, 8);
            this.hud.fillStyle(0x1e293b, 1);
            this.hud.fillRoundedRect(x + 8, y + 20, width - 16, 8, 4);
            this.hud.fillStyle(
              ratio > 0.5 ? 0x22c55e : ratio > 0.25 ? 0xf59e0b : 0xef4444,
              1
            );
            this.hud.fillRoundedRect(x + 8, y + 20, (width - 16) * ratio, 8, 4);

            this.hudText?.setPosition(x + 8, y + 5);
            this.hudText?.setText(`HP ${Math.max(0, this.currentHealth)}/${this.baseHealth}`);

            this.hudLives?.setPosition(x + width - 62, y + 5);
            this.hudLives?.setText(`LIVES ${this.currentLives}`);
          }

          private createWizard() {
            const shadow = this.add.ellipse(
              0,
              TILE * 0.3,
              TILE * 0.56,
              TILE * 0.16,
              0x000000,
              0.4
            );

            const body = this.add.graphics();
            body.fillStyle(0x7c3aed, 1);
            body.fillTriangle(
              -TILE * 0.3,
              TILE * 0.24,
              TILE * 0.3,
              TILE * 0.24,
              0,
              -TILE * 0.14
            );
            body.fillStyle(0xa78bfa, 1);
            body.fillRoundedRect(-TILE * 0.2, -TILE * 0.1, TILE * 0.4, TILE * 0.16, 5);
            body.fillStyle(0xfcd34d, 1);
            body.fillCircle(0, -TILE * 0.02, TILE * 0.05);

            const hat = this.add.graphics();
            hat.fillStyle(0x5b21b6, 1);
            hat.fillTriangle(
              -TILE * 0.26,
              -TILE * 0.18,
              TILE * 0.26,
              -TILE * 0.18,
              TILE * 0.06,
              -TILE * 0.52
            );
            hat.fillStyle(0x4c1d95, 1);
            hat.fillRoundedRect(
              -TILE * 0.32,
              -TILE * 0.2,
              TILE * 0.64,
              TILE * 0.07,
              3
            );

            const staff = this.add.rectangle(
              TILE * 0.3,
              0,
              2.5,
              TILE * 0.5,
              0x78350f
            );
            const orb = this.add.circle(
              TILE * 0.3,
              -TILE * 0.3,
              TILE * 0.07,
              0x22d3ee
            );

            const container = this.add.container(0, 0, [
              shadow,
              body,
              hat,
              staff,
              orb,
            ]);

            this.tweens.add({
              targets: orb,
              alpha: 0.35,
              scale: 1.25,
              duration: 720,
              yoyo: true,
              repeat: -1,
              ease: "Sine.easeInOut",
            });

            return container;
          }

          private createForestFallback() {
            const radius = TILE * 0.29;
            const body = this.add.circle(0, 0, radius, 0xf59e0b);
            const outline = this.add.circle(0, 0, radius, 0x000000, 0);
            outline.setStrokeStyle(3, 0xfde68a, 0.9);
            const eyeLeft = this.add.circle(-radius * 0.35, -radius * 0.12, 2.5, 0x1f2937);
            const eyeRight = this.add.circle(radius * 0.35, -radius * 0.12, 2.5, 0x1f2937);

            return this.add.container(0, 0, [body, outline, eyeLeft, eyeRight]);
          }

          private createPatrols() {
            if (!this.isFactory()) return;

            this.patrolNodes = this.patrolConfig.map((patrol) => {
              const path = (patrol.path ?? [])
                .map((waypoint) => {
                  const [x, y] = waypoint.split(",").map((value) => Number.parseInt(value, 10));
                  return {
                    x: Number.isFinite(x) ? (x as number) : 0,
                    y: Number.isFinite(y) ? (y as number) : 0,
                  };
                });

              const first = path[0] ?? { x: 0, y: 0 };
              const glow = this.add.circle(0, 0, TILE * 0.36, 0xef4444, 0.18);
              const body = this.add.circle(0, 0, TILE * 0.22, 0xdc2626);
              const rim = this.add.circle(0, 0, TILE * 0.22, 0x000000, 0);
              rim.setStrokeStyle(2, 0xfca5a5, 0.9);
              const eye = this.add.rectangle(0, 0, TILE * 0.18, TILE * 0.05, 0xfef2f2);
              const sprite = this.add.container(
                this.centerX(first.x),
                this.centerY(first.y),
                [glow, body, rim, eye]
              );
              sprite.setDepth(9);

              this.tweens.add({
                targets: glow,
                scale: 1.3,
                alpha: 0.35,
                duration: 620,
                yoyo: true,
                repeat: -1,
                ease: "Sine.easeInOut",
              });

              return { sprite, path, index: 0 };
            });
          }

          private advancePatrols() {
            for (const node of this.patrolNodes) {
              if (node.path.length === 0) continue;

              node.index = (node.index + 1) % node.path.length;
              const waypoint = node.path[node.index];

              if (!waypoint) continue;

              this.tweens.add({
                targets: node.sprite,
                x: this.centerX(waypoint.x),
                y: this.centerY(waypoint.y),
                duration: 150,
                ease: "Sine.easeInOut",
              });

              if (
                waypoint.x === this.position.x &&
                waypoint.y === this.position.y
              ) {
                this.cameras.main.shake(120, 0.004);
              }
            }
          }

          private findTile(tile: string): Position | null {
            for (let y = 0; y < this.cells.length; y += 1) {
              const row = this.cells[y];

              if (!row) continue;

              for (let x = 0; x < row.length; x += 1) {
                if (row[x] === tile) return { x, y };
              }
            }

            return null;
          }

          private findNearby(tile: string): Position | null {
            for (const offset of neighbours) {
              const x = this.position.x + offset.x;
              const y = this.position.y + offset.y;
              const row = this.cells[y];

              if (row && row[x] === tile) return { x, y };
            }

            return null;
          }

          private px(x: number) {
            return PADDING + x * TILE;
          }

          private py(y: number) {
            return PADDING + y * TILE;
          }

          private centerX(x: number) {
            return this.px(x) + TILE / 2;
          }

          private centerY(y: number) {
            return this.py(y) + TILE / 2;
          }

          private drawBoard() {
            const g = this.board;

            if (!g) return;

            g.clear();
            g.fillStyle(
              this.isFactory()
                ? 0x0a1017
                : this.isCastle()
                  ? 0x140f24
                  : this.isWarrior()
                    ? 0x0b1220
                    : 0x08111f,
              1
            );
            g.fillRoundedRect(
              0,
              0,
              columns * TILE + PADDING * 2,
              rows * TILE + PADDING * 2,
              14
            );

            for (let y = 0; y < rows; y += 1) {
              for (let x = 0; x < columns; x += 1) {
                this.drawTile(g, this.cells[y]?.[x] ?? "#", x, y);
              }
            }
          }

          private drawTile(
            g: PhaserTypes.GameObjects.Graphics,
            cell: string,
            x: number,
            y: number
          ) {
            const px = this.px(x);
            const py = this.py(y);
            const size = TILE - 2;
            const cx = this.centerX(x);
            const cy = this.centerY(y);

            if (this.isFactory()) {
              this.drawFactoryTile(g, cell, x, y, px, py, size, cx, cy);
              return;
            }

            if (this.isCastle()) {
              this.drawCastleTile(g, cell, x, y, px, py, size, cx, cy);
              return;
            }

            if (this.isWarrior()) {
              this.drawWarriorTile(g, cell, x, y, px, py, size, cx, cy);
              return;
            }

            const floor = (y + x) % 2 === 0 ? 0x142c3d : 0x112635;
            const isWall = cell === "#";
            const isWater = cell === "W";
            const isRock = cell === "R";

            if (isWall) {
              g.fillStyle(0x092018, 1);
              g.fillRoundedRect(px, py, size, size, 6);
              g.fillStyle(0x166534, 1);
              g.fillCircle(cx - 6, cy - 4, size * 0.22);
              g.fillCircle(cx + 8, cy + 2, size * 0.26);
              g.fillStyle(0x15803d, 1);
              g.fillCircle(cx + 1, cy - 9, size * 0.18);
              return;
            }

            if (isWater) {
              g.fillStyle(0x0e7490, 1);
              g.fillRoundedRect(px, py, size, size, 6);
              g.lineStyle(2, 0x67e8f9, 0.65);
              g.beginPath();
              g.moveTo(px + 7, cy);
              g.lineTo(px + 14, cy - 4);
              g.lineTo(px + 21, cy);
              g.lineTo(px + 28, cy - 4);
              g.strokePath();
              return;
            }

            g.fillStyle(isRock ? 0x334155 : floor, 1);
            g.fillRoundedRect(px, py, size, size, 6);

            if (isRock) {
              g.fillStyle(0x64748b, 1);
              g.fillTriangle(
                px + size * 0.2,
                py + size * 0.78,
                px + size * 0.5,
                py + size * 0.22,
                px + size * 0.8,
                py + size * 0.78
              );
              g.fillStyle(0x94a3b8, 1);
              g.fillTriangle(
                px + size * 0.38,
                py + size * 0.78,
                px + size * 0.5,
                py + size * 0.22,
                px + size * 0.62,
                py + size * 0.78
              );
              return;
            }

            switch (cell) {
              case "C": {
                g.fillStyle(0xfbbf24, 1);
                g.fillCircle(cx, cy, TILE * 0.24);
                g.fillStyle(0xfef3c7, 1);
                g.fillCircle(cx - 3, cy - 3, TILE * 0.08);
                g.lineStyle(2, 0xb45309, 1);
                g.strokeCircle(cx, cy, TILE * 0.24);
                break;
              }
              case "K": {
                g.lineStyle(3, 0xfbbf24, 1);
                g.strokeCircle(cx - 5, cy - 6, TILE * 0.16);
                g.fillStyle(0xfbbf24, 1);
                g.fillRect(cx - 2, cy - 2, 4, TILE * 0.34);
                g.fillRect(cx + 2, cy + TILE * 0.24, 8, 4);
                g.fillRect(cx + 2, cy + TILE * 0.34, 6, 4);
                break;
              }
              case "G": {
                g.fillStyle(0x78350f, 1);
                g.fillRoundedRect(px + 5, py + 4, size - 10, size - 8, 4);
                g.fillStyle(0xb45309, 1);
                for (let index = 0; index < 3; index += 1) {
                  g.fillRect(px + 10 + index * 8, py + 6, 3, size - 12);
                }
                g.fillStyle(0xfbbf24, 1);
                g.fillCircle(cx, cy, 3);
                break;
              }
              case "H": {
                g.fillStyle(0x7c2d12, 1);
                g.fillRoundedRect(px + 7, py + 12, size - 14, size - 22, 4);
                g.fillStyle(0xea580c, 1);
                g.fillRoundedRect(px + 7, py + 12, size - 14, 7, 3);
                g.fillStyle(0xfbbf24, 1);
                g.fillRect(cx - 2, py + 23, 4, 8);
                break;
              }
              case "O": {
                g.fillStyle(0x7c2d12, 1);
                g.fillRoundedRect(px + 7, py + 18, size - 14, size - 26, 4);
                g.fillStyle(0xea580c, 1);
                g.fillRoundedRect(px + 7, py + 5, size - 14, 8, 3);
                g.fillStyle(0xfbbf24, 1);
                g.fillCircle(cx, py + 30, 3);
                break;
              }
              case "E": {
                g.fillStyle(0x22c55e, 0.24);
                g.fillCircle(cx, cy, TILE * 0.42);
                g.fillStyle(0x4ade80, 0.95);
                g.fillCircle(cx, cy, TILE * 0.24);
                g.fillStyle(0xdcfce7, 1);
                g.fillCircle(cx, cy, TILE * 0.1);
                break;
              }
              case ":": {
                g.fillStyle(0xb45309, 0.85);
                g.fillRect(px + 4, py + size * 0.35, 6, size * 0.4);
                g.fillRect(px + size - 10, py + size * 0.35, 6, size * 0.4);
                break;
              }
              default:
                break;
            }
          }

          private drawFactoryTile(
            g: PhaserTypes.GameObjects.Graphics,
            cell: string,
            x: number,
            y: number,
            px: number,
            py: number,
            size: number,
            cx: number,
            cy: number
          ) {
            const floor = (y + x) % 2 === 0 ? 0x131c26 : 0x111923;
            const isWall = cell === "#";

            if (isWall) {
              g.fillStyle(0x1e293b, 1);
              g.fillRoundedRect(px, py, size, size, 4);
              g.fillStyle(0x334155, 1);
              g.fillRect(px + 3, py + 3, size - 6, 5);
              g.fillStyle(0x0f172a, 1);
              g.fillRect(px + 3, py + size - 8, size - 6, 5);
              g.fillStyle(0x22d3ee, 0.35);
              g.fillRect(px + 8, py + size * 0.5, size - 16, 2);
              return;
            }

            g.fillStyle(floor, 1);
            g.fillRoundedRect(px, py, size, size, 4);

            // Subtle tile seams.
            g.lineStyle(1, 0x1f2937, 0.9);
            g.strokeRoundedRect(px, py, size, size, 4);

            switch (cell) {
              case "C": {
                g.fillStyle(0x0e7490, 0.35);
                g.fillCircle(cx, cy, TILE * 0.34);
                g.fillStyle(0x22d3ee, 1);
                g.fillTriangle(cx, cy - TILE * 0.2, cx + TILE * 0.17, cy, cx, cy + TILE * 0.2);
                g.fillTriangle(cx, cy - TILE * 0.2, cx - TILE * 0.17, cy, cx, cy + TILE * 0.2);
                g.fillStyle(0xe0f2fe, 1);
                g.fillCircle(cx, cy, TILE * 0.05);
                break;
              }
              case "1":
              case "2":
              case "3":
              case "4": {
                g.fillStyle(0x0f172a, 1);
                g.fillRoundedRect(px + 9, py + 12, size - 18, size - 22, 4);
                g.fillStyle(0xef4444, 1);
                g.fillRoundedRect(cx - 3, py + 16, 6, 11, 2);
                g.fillStyle(0xfca5a5, 1);
                g.fillCircle(cx, py + 30, 3.5);
                break;
              }
              case "o": {
                g.fillStyle(0x0f172a, 1);
                g.fillRoundedRect(px + 9, py + 12, size - 18, size - 22, 4);
                g.fillStyle(0x22c55e, 1);
                g.fillRoundedRect(cx + 0, py + 24, 8, 5, 2);
                g.fillStyle(0xbbf7d0, 1);
                g.fillCircle(cx - 4, py + 26, 3.5);
                break;
              }
              case "L": {
                g.fillStyle(this.securityOff ? 0x334155 : 0x7f1d1d, 1);
                g.fillRect(px + 3, py + size * 0.42, 6, size * 0.16);
                g.fillRect(px + size - 9, py + size * 0.42, 6, size * 0.16);
                if (this.securityOff) {
                  g.fillStyle(0x64748b, 0.5);
                  g.fillRect(px + 9, cy - 1, size - 18, 2);
                } else {
                  g.fillStyle(0xef4444, 0.35);
                  g.fillRect(px + 8, py + size * 0.18, size - 16, size * 0.64);
                  g.fillStyle(0xf87171, 1);
                  g.fillRect(px + 8, cy - 1.5, size - 16, 3);
                }
                break;
              }
              case "D": {
                if (this.securityOff) {
                  g.fillStyle(0x0f172a, 1);
                  g.fillRect(px + 2, py + 6, 4, size - 12);
                  g.fillRect(px + size - 6, py + 6, 4, size - 12);
                  g.fillStyle(0x22c55e, 0.5);
                  g.fillCircle(px + 6, cy, 2);
                  g.fillCircle(px + size - 6, cy, 2);
                } else {
                  g.fillStyle(0x7f1d1d, 1);
                  g.fillRoundedRect(px + 3, py + 5, size - 6, size - 10, 3);
                  g.fillStyle(0xef4444, 1);
                  for (let index = 0; index < 4; index += 1) {
                    g.fillRect(px + 8 + index * 7, py + 8, 3, size - 16);
                  }
                  g.fillStyle(0xfca5a5, 1);
                  g.fillCircle(cx, cy, 2.5);
                }
                break;
              }
              case "Q": {
                if (this.pressedPlates.size > 0) {
                  g.fillStyle(0x0f172a, 1);
                  g.fillRect(px + 2, py + 6, 4, size - 12);
                  g.fillRect(px + size - 6, py + 6, 4, size - 12);
                  g.fillStyle(0xfbbf24, 0.5);
                  g.fillCircle(px + 6, cy, 2);
                  g.fillCircle(px + size - 6, cy, 2);
                } else {
                  g.fillStyle(0x78350f, 1);
                  g.fillRoundedRect(px + 3, py + 5, size - 6, size - 10, 3);
                  g.fillStyle(0xf59e0b, 1);
                  for (let index = 0; index < 3; index += 1) {
                    g.fillRect(px + 9 + index * 9, py + 8, 4, size - 16);
                  }
                }
                break;
              }
              case "P": {
                const pressed = this.pressedPlates.has(`${x},${y}`);
                g.fillStyle(pressed ? 0x22c55e : 0x475569, 1);
                g.fillRoundedRect(px + 7, py + 8, size - 14, size - 16, 4);
                g.lineStyle(2, pressed ? 0xbbf7d0 : 0x94a3b8, 1);
                g.strokeRoundedRect(px + 10, py + 11, size - 20, size - 22, 3);
                break;
              }
              case "R": {
                g.fillStyle(0x475569, 1);
                g.fillRoundedRect(px + 10, py + 12, size - 20, size - 22, 5);
                g.fillStyle(0x94a3b8, 1);
                g.fillRect(cx - 2, py + 7, 2, 6);
                g.fillStyle(0xef4444, 1);
                g.fillCircle(cx - 4, py + 22, 2.5);
                g.fillCircle(cx + 4, py + 22, 2.5);
                break;
              }
              case "r": {
                g.fillStyle(0x14532d, 1);
                g.fillRoundedRect(px + 10, py + 12, size - 20, size - 22, 5);
                g.fillStyle(0x4ade80, 1);
                g.fillCircle(cx - 4, py + 22, 2.5);
                g.fillCircle(cx + 4, py + 22, 2.5);
                break;
              }
              case "X": {
                g.fillStyle(0x22c55e, 0.2);
                g.fillCircle(cx, cy, TILE * 0.4);
                g.fillStyle(0x4ade80, 0.95);
                g.fillCircle(cx, cy, TILE * 0.24);
                g.fillStyle(0x052e16, 1);
                g.fillTriangle(
                  cx - TILE * 0.09,
                  cy - TILE * 0.12,
                  cx + TILE * 0.12,
                  cy,
                  cx - TILE * 0.09,
                  cy + TILE * 0.12
                );
                break;
              }
              default: {
                if (cell === ".") {
                  g.fillStyle(0x1e293b, 0.6);
                  g.fillCircle(px + size - 7, py + 7, 1.5);
                }
                break;
              }
            }
          }


          private drawCastleTile(
            g: PhaserTypes.GameObjects.Graphics,
            cell: string,
            x: number,
            y: number,
            px: number,
            py: number,
            size: number,
            cx: number,
            cy: number
          ) {
            const floor = (y + x) % 2 === 0 ? 0x2a2140 : 0x251c39;
            const isWall = cell === "#";

            if (isWall) {
              g.fillStyle(0x3f3a52, 1);
              g.fillRoundedRect(px, py, size, size, 3);
              g.fillStyle(0x57506d, 1);
              g.fillRect(px + 3, py + 5, size - 6, 7);
              g.fillRect(px + 3, py + 21, size - 6, 7);
              g.fillStyle(0x2f2b40, 1);
              g.fillRect(px + size * 0.48, py + 5, 2, 23);
              return;
            }

            g.fillStyle(floor, 1);
            g.fillRoundedRect(px, py, size, size, 3);
            g.lineStyle(1, 0x3b3055, 0.85);
            g.strokeRoundedRect(px, py, size, size, 3);

            switch (cell) {
              case "C": {
                g.fillStyle(0xfacc15, 1);
                g.fillCircle(cx, cy, TILE * 0.22);
                g.fillStyle(0xfef9c3, 1);
                g.fillCircle(cx - 3, cy - 3, TILE * 0.07);
                g.lineStyle(2, 0xa16207, 1);
                g.strokeCircle(cx, cy, TILE * 0.22);
                break;
              }
              case "K": {
                g.lineStyle(3, 0xfacc15, 1);
                g.strokeCircle(cx - 4, cy - 5, TILE * 0.15);
                g.fillStyle(0xfacc15, 1);
                g.fillRect(cx - 1, cy - 1, 4, TILE * 0.32);
                g.fillRect(cx + 3, cy + TILE * 0.2, 7, 4);
                g.fillRect(cx + 3, cy + TILE * 0.3, 5, 4);
                break;
              }
              case "G": {
                g.fillStyle(0x4c1d95, 1);
                g.fillRoundedRect(px + 4, py + 4, size - 8, size - 8, 4);
                g.fillStyle(0xa78bfa, 1);
                for (let index = 0; index < 3; index += 1) {
                  g.fillRect(px + 9 + index * 8, py + 6, 3, size - 12);
                }
                g.fillStyle(0xfcd34d, 1);
                g.fillCircle(cx, cy, 3);
                break;
              }
              case ":":
              case "o": {
                if (cell === "o") {
                  g.fillStyle(0x4c1d95, 1);
                  g.fillRoundedRect(px + 9, py + 12, size - 18, size - 22, 4);
                  g.fillStyle(0xfcd34d, 1);
                  g.fillCircle(cx, py + 24, 4);
                  g.fillStyle(0xfef9c3, 1);
                  g.fillCircle(cx - 2, py + 22, 1.5);
                } else {
                  g.fillStyle(0xa78bfa, 0.85);
                  g.fillRect(px + 4, py + size * 0.35, 6, size * 0.4);
                  g.fillRect(px + size - 10, py + size * 0.35, 6, size * 0.4);
                }
                break;
              }
              case "H":
              case "O": {
                const opened = cell === "O";
                g.fillStyle(0x7c2d12, 1);
                g.fillRoundedRect(px + 7, py + 14, size - 14, size - 24, 4);
                g.fillStyle(opened ? 0x78350f : 0xea580c, 1);
                g.fillRoundedRect(px + 7, py + 12, size - 14, 8, 3);
                g.fillStyle(0xfacc15, 1);
                g.fillRect(cx - 2, py + 24, 4, 7);
                break;
              }
              case "D": {
                if (this.securityOff) {
                  g.fillStyle(0x2a2140, 1);
                  g.fillRect(px + 2, py + 6, 4, size - 12);
                  g.fillRect(px + size - 6, py + 6, 4, size - 12);
                  g.fillStyle(0xa78bfa, 0.5);
                  g.fillCircle(px + 6, cy, 2);
                  g.fillCircle(px + size - 6, cy, 2);
                } else {
                  g.fillStyle(0x4c1d95, 1);
                  g.fillRoundedRect(px + 3, py + 5, size - 6, size - 10, 3);
                  g.fillStyle(0xc4b5fd, 1);
                  for (let index = 0; index < 3; index += 1) {
                    g.fillRect(px + 9 + index * 9, py + 8, 4, size - 16);
                  }
                  g.fillStyle(0xfcd34d, 1);
                  g.fillCircle(cx, cy, 3);
                }
                break;
              }
              case "1":
              case "2":
              case "3":
              case "4": {
                g.fillStyle(0x1e1b2e, 1);
                g.fillRoundedRect(px + 9, py + 12, size - 18, size - 22, 4);
                g.fillStyle(0xa78bfa, 1);
                g.fillRoundedRect(cx - 3, py + 16, 6, 10, 2);
                g.fillStyle(0xfcd34d, 1);
                g.fillCircle(cx, py + 30, 3.5);
                break;
              }
              case "!": {
                g.fillStyle(0x581c87, 1);
                g.fillCircle(cx, cy, TILE * 0.26);
                g.fillStyle(0x7e22ce, 1);
                g.fillTriangle(
                  cx - TILE * 0.24,
                  cy - TILE * 0.02,
                  cx - TILE * 0.1,
                  cy - TILE * 0.3,
                  cx - TILE * 0.02,
                  cy - TILE * 0.04
                );
                g.fillTriangle(
                  cx + TILE * 0.24,
                  cy - TILE * 0.02,
                  cx + TILE * 0.1,
                  cy - TILE * 0.3,
                  cx + TILE * 0.02,
                  cy - TILE * 0.04
                );
                g.fillStyle(0xfca5a5, 1);
                g.fillCircle(cx - 5, cy - 1, 2.5);
                g.fillCircle(cx + 5, cy - 1, 2.5);
                g.fillStyle(0x1f2937, 1);
                g.fillCircle(cx - 5, cy - 1, 1.2);
                g.fillCircle(cx + 5, cy - 1, 1.2);
                break;
              }
              case "N":
              case "n": {
                const talked = cell === "n";
                g.fillStyle(talked ? 0x14532d : 0x1d4ed8, 1);
                g.fillTriangle(
                  px + size * 0.22,
                  py + size * 0.82,
                  px + size * 0.78,
                  py + size * 0.82,
                  cx,
                  py + size * 0.36
                );
                g.fillStyle(0xfde68a, 1);
                g.fillCircle(cx, py + size * 0.32, TILE * 0.12);
                g.fillStyle(talked ? 0x4ade80 : 0x93c5fd, 1);
                g.fillCircle(cx - 2.5, py + size * 0.3, 1.3);
                g.fillCircle(cx + 2.5, py + size * 0.3, 1.3);
                break;
              }
              case "X":
              case "E": {
                g.fillStyle(0x7c3aed, 0.22);
                g.fillCircle(cx, cy, TILE * 0.42);
                g.fillStyle(0xa78bfa, 0.95);
                g.fillCircle(cx, cy, TILE * 0.24);
                g.fillStyle(0xede9fe, 1);
                g.fillCircle(cx, cy, TILE * 0.1);
                g.lineStyle(2, 0x22d3ee, 0.9);
                g.strokeCircle(cx, cy, TILE * 0.32);
                break;
              }
              default:
                break;
            }
          }


          private drawWarriorTile(
            g: PhaserTypes.GameObjects.Graphics,
            cell: string,
            x: number,
            y: number,
            px: number,
            py: number,
            size: number,
            cx: number,
            cy: number
          ) {
            const floor = (y + x) % 2 === 0 ? 0x172033 : 0x141c2d;

            if (cell === "#") {
              g.fillStyle(0x25324a, 1);
              g.fillRoundedRect(px, py, size, size, 3);
              g.fillStyle(0x36455f, 1);
              g.fillRect(px + 3, py + 4, size - 6, 6);
              g.fillStyle(0x0f172a, 1);
              g.fillRect(px + 3, py + size - 9, size - 6, 5);
              g.fillStyle(0x64748b, 0.8);
              g.fillRect(px + 6, py + size * 0.5, size - 12, 2);
              return;
            }

            g.fillStyle(floor, 1);
            g.fillRoundedRect(px, py, size, size, 3);
            g.lineStyle(1, 0x1f2b44, 0.9);
            g.strokeRoundedRect(px, py, size, size, 3);

            switch (cell) {
              case "C": {
                g.fillStyle(0xfacc15, 1);
                g.fillCircle(cx, cy, TILE * 0.2);
                g.fillStyle(0xfef9c3, 1);
                g.fillCircle(cx - 3, cy - 3, TILE * 0.06);
                g.lineStyle(2, 0xa16207, 1);
                g.strokeCircle(cx, cy, TILE * 0.2);
                break;
              }
              case "H":
              case "O": {
                g.fillStyle(0x7c2d12, 1);
                g.fillRoundedRect(px + 8, py + 14, size - 16, size - 24, 4);
                g.fillStyle(cell === "O" ? 0x78350f : 0xea580c, 1);
                g.fillRoundedRect(px + 8, py + 12, size - 16, 8, 3);
                g.fillStyle(0xfacc15, 1);
                g.fillRect(cx - 2, py + 24, 4, 7);
                break;
              }
              case "X":
              case "E": {
                g.fillStyle(0x22c55e, 0.2);
                g.fillCircle(cx, cy, TILE * 0.4);
                g.fillStyle(0x4ade80, 0.95);
                g.fillCircle(cx, cy, TILE * 0.23);
                g.fillStyle(0x052e16, 1);
                g.fillTriangle(
                  cx - TILE * 0.09,
                  cy - TILE * 0.12,
                  cx + TILE * 0.12,
                  cy,
                  cx - TILE * 0.09,
                  cy + TILE * 0.12
                );
                break;
              }
              default: {
                if ((x * 7 + y * 13) % 11 === 0) {
                  g.fillStyle(0x334155, 0.55);
                  g.fillCircle(cx, cy, 1.6);
                }
                break;
              }
            }
          }

          private applyWarriorFrame(frame: WarriorFrame) {
            this.currentHealth = frame.health;
            this.currentLives = frame.lives;
            this.position = { ...frame.position };
            this.updatePlayer(false);
            this.updateGun(frame.facing);

            frame.enemies.forEach((entry) => {
              const sprite = this.ensureEnemySprite(
                entry.id,
                entry.type,
                entry.hp,
                entry.maxHp,
                entry.alive
              );

              sprite.container.setPosition(
                this.centerX(entry.x),
                this.centerY(entry.y)
              );
              sprite.container.setAlpha(entry.alive ? 1 : 0.2);
              sprite.container.setScale(
                entry.type === "boss" ? 1.18 : entry.type === "turret" ? 1.05 : 1
              );
              this.drawEnemyBar(sprite.bar, entry.hp, entry.maxHp);
            });

            if (frame.shot) {
              const bullet = this.add.circle(
                this.centerX(frame.shot.fromX),
                this.centerY(frame.shot.fromY),
                3,
                0x7dd3fc
              );
              bullet.setDepth(12);
              this.tweens.add({
                targets: bullet,
                x: this.centerX(frame.shot.toX),
                y: this.centerY(frame.shot.toY),
                duration: 130,
                onComplete: () => bullet.destroy(),
              });

              if (frame.shot.hit) {
                const impact = this.add.circle(
                  this.centerX(frame.shot.toX),
                  this.centerY(frame.shot.toY),
                  10,
                  0xfbbf24,
                  0.85
                );
                impact.setDepth(12);
                this.tweens.add({
                  targets: impact,
                  scale: 1.8,
                  alpha: 0,
                  duration: 220,
                  onComplete: () => impact.destroy(),
                });
              }
            }

            frame.enemyShots?.forEach((shot) => {
              const bullet = this.add.circle(
                this.centerX(shot.fromX),
                this.centerY(shot.fromY),
                3,
                0xf87171
              );
              bullet.setDepth(12);
              this.tweens.add({
                targets: bullet,
                x: this.centerX(shot.toX),
                y: this.centerY(shot.toY),
                duration: 170,
                onComplete: () => bullet.destroy(),
              });
            });

            if (frame.collected) {
              frame.collected.forEach((coin) => this.markTile(coin.x, coin.y, "."));
              this.drawBoard();
            }

            if (frame.chestOpened) {
              this.markTile(frame.chestOpened.x, frame.chestOpened.y, "O");
              this.drawBoard();
            }

            if (frame.playerHit) {
              this.cameras.main.shake(120, 0.004);
              this.player?.setAlpha(0.55);
              this.tweens.add({ targets: this.player, alpha: 1, duration: 220 });
            }

            this.drawHealthHud();

            if (frame.completed) {
              this.tweens.add({
                targets: this.player,
                scale: 1.2,
                duration: 220,
                yoyo: true,
                repeat: 1,
              });
            }
          }

          private updateGun(facing: WarriorFrame["facing"]) {
            const gun = this.gun;
            if (!gun) return;

            const offset = TILE * 0.28;

            if (facing === "up") {
              gun.setPosition(0, -offset);
              gun.setRotation(0);
            } else if (facing === "down") {
              gun.setPosition(0, offset);
              gun.setRotation(0);
            } else if (facing === "left") {
              gun.setPosition(-offset, 0);
              gun.setRotation(Math.PI / 2);
            } else {
              gun.setPosition(offset, 0);
              gun.setRotation(Math.PI / 2);
            }
          }

          private updatePlayer(animate: boolean) {
            if (!this.player) return;

            const x = this.centerX(this.position.x);
            const y = this.centerY(this.position.y);

            if (animate) {
              this.tweens.add({
                targets: this.player,
                x,
                y,
                duration: 170,
                ease: "Sine.easeInOut",
              });
            } else {
              this.player.setPosition(x, y);
            }
          }

          private pulsePlayer(tint: number) {
            if (!this.player) return;

            this.player.setAlpha(0.55);
            this.tweens.add({
              targets: this.player,
              alpha: 1,
              duration: 220,
            });

            if (tint === 0xef4444) {
              this.cameras.main.shake(110, 0.003);
            }
          }

          private markTile(x: number, y: number, value: string) {
            const row = this.cells[y];
            if (row) row[x] = value;
          }

          private applyStep(
            action: GameAction,
            entry: SimulationLogEntry | undefined
          ) {
            this.applyAction(action, entry);
            this.advancePatrols();
          }

          private applyAction(
            action: GameAction,
            entry: SimulationLogEntry | undefined
          ) {
            const status = entry?.status;

            if (!status || status === "ignored") {
              this.pulsePlayer(0xf59e0b);
              return;
            }

            if (status === "blocked") {
              this.pulsePlayer(0xef4444);
              return;
            }

            const move = movement[action.name];

            if (move) {
              this.position = {
                x: this.position.x + move.x,
                y: this.position.y + move.y,
              };
              this.updatePlayer(true);

              const landed = this.cells[this.position.y]?.[this.position.x];
              if (landed === "P") {
                const key = `${this.position.x},${this.position.y}`;
                if (!this.pressedPlates.has(key)) {
                  this.pressedPlates.add(key);
                  this.drawBoard();
                }
              }

              if (status === "complete") {
                this.player?.setDepth(11);
                this.tweens.add({
                  targets: this.player,
                  scale: 1.25,
                  duration: 220,
                  yoyo: true,
                  repeat: 1,
                });
              }

              return;
            }

            if (action.name === "collectCoin" || action.name === "collectCore") {
              const tile = action.name === "collectCoin" ? "C" : "C";
              const coin = this.findNearby(tile);
              if (coin) {
                this.markTile(coin.x, coin.y, ".");
                this.drawBoard();
                this.pulsePlayer(0xfbbf24);
              }
              return;
            }

            if (action.name === "collectKey") {
              const key = this.findNearby("K");
              if (key) {
                this.markTile(key.x, key.y, ".");
                this.drawBoard();
                this.pulsePlayer(0xfbbf24);
              }
              return;
            }

            if (action.name === "openGate") {
              const gate = this.findNearby("G");
              if (gate) {
                this.markTile(gate.x, gate.y, ":");
                this.drawBoard();
              }
              return;
            }

            if (action.name === "openChest") {
              const chest = this.findNearby("H");
              if (chest) {
                this.markTile(chest.x, chest.y, "O");
                this.drawBoard();
              }
              return;
            }

            if (action.name === "activateSwitch") {
              const switchTile = this.findNearby("1") ??
                this.findNearby("2") ??
                this.findNearby("3") ??
                this.findNearby("4");

              if (switchTile) {
                this.markTile(switchTile.x, switchTile.y, "o");
              }

              this.securityOff = true;
              this.drawBoard();
              return;
            }

            if (action.name === "rescueRobot") {
              const robot = this.findNearby("R");
              if (robot) {
                this.markTile(robot.x, robot.y, "r");
                this.drawBoard();
                this.pulsePlayer(0x4ade80);
              }
              return;
            }

            if (action.name === "banishGuardian") {
              const guardian = this.findNearby("!");
              if (guardian) {
                this.markTile(guardian.x, guardian.y, ".");
                this.drawBoard();
                this.pulsePlayer(0xa78bfa);
              }
              return;
            }

            if (action.name === "talkToNpc") {
              const npc = this.findNearby("N");
              if (npc) {
                this.markTile(npc.x, npc.y, "n");
                this.drawBoard();
                this.pulsePlayer(0x4ade80);
              }
              return;
            }

            if (action.name === "wait") {
              this.pulsePlayer(0x38bdf8);
            }
          }

          public reset() {
            this.running = false;

            if (!this.ready) {
              this.queued = null;
              return;
            }

            this.buildScene();
          }

          public play(actions: GameAction[], result: SimulationResult) {
            if (!this.ready) {
              this.queued = { actions, result };
              return;
            }

            if (this.running) return;

            this.buildScene();
            this.running = true;

            if (this.isWarrior() && result.frames && result.frames.length > 0) {
              const frames = result.frames;

              this.applyWarriorFrame(frames[0]!);

              frames.slice(1).forEach((frame, index) => {
                const timer = this.time.delayedCall(
                  (index + 1) * 430,
                  () => this.applyWarriorFrame(frame)
                );
                this.timers.push(timer);
              });

              const finish = this.time.delayedCall(
                frames.length * 430 + 360,
                () => {
                  this.running = false;
                  this.onPlaybackEnd?.();
                }
              );
              this.timers.push(finish);
              return;
            }

            actions.forEach((action, index) => {
              const timer = this.time.delayedCall(index * 270, () => {
                this.applyStep(action, result.log[index]);
              });
              this.timers.push(timer);
            });

            const finish = this.time.delayedCall(
              actions.length * 270 + 420,
              () => {
                this.running = false;
                this.onPlaybackEnd?.();
              }
            );
            this.timers.push(finish);
          }
        }

        const scene = new TreasureScene(
          gridRef.current,
          patrolsRef.current,
          enemiesRef.current,
          healthRef.current,
          livesRef.current,
          themeRef.current
        );
        scene.onPlaybackEnd = () => endCallbackRef.current?.();
        const game = new PhaserLib.Game({
          type: PhaserLib.AUTO,
          parent: containerRef.current,
          width: columns * TILE + PADDING * 2,
          height: rows * TILE + PADDING * 2,
          backgroundColor:
            themeRef.current === "robot"
              ? "#0a1017"
              : themeRef.current === "wizard"
                ? "#140f24"
                : themeRef.current === "warrior"
                  ? "#0b1220"
                  : "#08111f",
          scene,
          banner: false,
          audio: { noAudio: true },
          render: { antialias: true, pixelArt: false },
        });

        sceneRef.current = scene as unknown as TreasureSceneLike;

        if (pendingRef.current) {
          const pending = pendingRef.current;
          pendingRef.current = null;
          window.setTimeout(() => {
            if (!disposed) scene.play(pending.actions, pending.result);
          }, 80);
        }

        return () => {
          sceneRef.current = null;
          game.destroy(true);
        };
      };

      let cleanup: (() => void) | undefined;

      boot().then((result) => {
        cleanup = result;
      });

      return () => {
        disposed = true;
        cleanup?.();
      };
    }, []);

    return (
      <div className="flex w-full justify-center overflow-x-auto">
        <div
          ref={containerRef}
          className={`rounded-2xl border border-border/60 p-1 shadow-2xl shadow-black/30 ${
            theme === "robot"
              ? "bg-[#0a1017]"
              : theme === "wizard"
                ? "bg-[#140f24]"
                : theme === "warrior"
                  ? "bg-[#0b1220]"
                  : "bg-[#08111f]"
          }`}
        />
      </div>
    );
  }
);

type TreasureSceneLike = {
  play: (actions: GameAction[], result: SimulationResult) => void;
  reset: () => void;
};
