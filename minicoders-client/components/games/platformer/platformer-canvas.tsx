"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Loader2 } from "lucide-react";

import type { PlatformerScene } from "@/components/games/platformer/platformer-scene";
import type {
  GameLevelDetail,
  PlatformerHudState,
  PlatformerTranscript,
} from "@/utils/types";

export type PlatformerCanvasHandle = {
  runAction: (name: string, value?: number | string) => void;
  reset: () => void;
  setPaused: (value: boolean) => void;
  getHud: () => PlatformerHudState | null;
};

type Props = {
  level: GameLevelDetail;
  className?: string;
  onState: (state: PlatformerHudState) => void;
  onComplete: (transcript: PlatformerTranscript) => void;
  onMessage: (message: string) => void;
};

export const PlatformerCanvas = forwardRef<
  PlatformerCanvasHandle,
  Props
>(function PlatformerCanvas(
  { level, className, onState, onComplete, onMessage },
  ref
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<import("phaser").Game | null>(null);
  const sceneRef = useRef<PlatformerScene | null>(null);
  const [ready, setReady] = useState(false);
  const stateCallbackRef = useRef(onState);
  const completeCallbackRef = useRef(onComplete);
  const messageCallbackRef = useRef(onMessage);

  stateCallbackRef.current = onState;
  completeCallbackRef.current = onComplete;
  messageCallbackRef.current = onMessage;

  const resolveScene = () => {
    if (sceneRef.current) return sceneRef.current;
    const scene = gameRef.current?.scene.getScene("PlatformerScene") as
      | PlatformerScene
      | undefined;
    if (scene) sceneRef.current = scene;
    return scene ?? null;
  };

  useImperativeHandle(ref, () => ({
    runAction(name, value) {
      resolveScene()?.runAction(name, value);
    },
    reset() {
      setReady(false);
      resolveScene()?.resetLevel();
    },
    setPaused(value) {
      resolveScene()?.setPaused(value);
    },
    getHud() {
      return resolveScene()?.getHud() ?? null;
    },
  }));

  useEffect(() => {
    const parent = containerRef.current;
    if (!parent) return;

    let disposed = false;

    const boot = async () => {
      const PhaserLib = (await import("phaser")).default;
      const { PlatformerScene: Scene } = await import(
        "./platformer-scene"
      );

      if (disposed) return;

      const width = Math.max(parent.clientWidth, 320);
      const height = Math.max(parent.clientHeight, 420);

      const game = new PhaserLib.Game({
        type: PhaserLib.AUTO,
        parent,
        width,
        height,
        backgroundColor: "#0d1a2b",
        pixelArt: true,
        roundPixels: true,
        scale: {
          mode: PhaserLib.Scale.RESIZE,
          autoCenter: PhaserLib.Scale.CENTER_BOTH,
        },
        physics: {
          default: "arcade",
          arcade: {
            gravity: { x: 0, y: 0 },
            debug: false,
          },
        },
        scene: [
          new Scene(level, {
            onState: (state) => stateCallbackRef.current(state),
            onComplete: (transcript) =>
              completeCallbackRef.current(transcript),
            onMessage: (message) => messageCallbackRef.current(message),
          }),
        ],
      });

      gameRef.current = game;
      const bindScene = () => {
        const scene = game.scene.getScene("PlatformerScene") as
          | PlatformerScene
          | undefined;
        if (scene) sceneRef.current = scene;
      };
      bindScene();
      game.events.once(PhaserLib.Core.Events.READY, bindScene);
      window.setTimeout(bindScene, 120);

      game.events.once(PhaserLib.Core.Events.READY, () => {
        if (!disposed) setReady(true);
      });
      game.scene.start("PlatformerScene");
      window.setTimeout(() => {
        if (!disposed) setReady(true);
      }, 700);
    };

    void boot();

    return () => {
      disposed = true;
      sceneRef.current = null;
      gameRef.current?.destroy(true);
      gameRef.current = null;
    };
  }, [level]);

  return (
    <div className={`relative overflow-hidden rounded-xl bg-[#0d1a2b] ${className ?? ""}`}>
      <div ref={containerRef} className="h-full w-full [&>canvas]:block" />
      {!ready ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-2 bg-code-surface/90 text-sm text-code-foreground/80">
          <Loader2 className="size-4 animate-spin" />
          Entering the Lost Kingdom...
        </div>
      ) : null}
    </div>
  );
});
