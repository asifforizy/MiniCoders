"use server";

import { cookies } from "next/headers";

import type {
  CompileLevelResult,
  GameDetail,
  GameLevelDetail,
  GamesData,
  PlatformerTranscript,
  PlayLevelResult,
} from "@/utils/types";

const baseUrl = () => {
  const url = process.env.BACKEND_API_URL;

  if (!url) {
    throw new Error("BACKEND_API_URL is not configured");
  }

  return url;
};

async function gameFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = (await cookies()).get("accessToken")?.value;
  const headers = new Headers(init?.headers);

  if (token) {
    headers.set("Cookie", `accessToken=${token}`);
  }

  if (init?.body) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${baseUrl()}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(json?.message ?? "Unable to load the game right now.");
  }

  return json.data as T;
}

export async function getGames(): Promise<GamesData> {
  return gameFetch<GamesData>("/api/v1/games");
}

export async function getGameBySlug(slug: string): Promise<GameDetail> {
  return gameFetch<GameDetail>(`/api/v1/games/${encodeURIComponent(slug)}`);
}

export async function getGameLevel(
  gameSlug: string,
  levelIdOrSlug: string
): Promise<GameLevelDetail> {
  return gameFetch<GameLevelDetail>(
    `/api/v1/games/${encodeURIComponent(gameSlug)}/levels/${encodeURIComponent(
      levelIdOrSlug
    )}`
  );
}

export async function compileGameLevel(
  gameSlug: string,
  levelIdOrSlug: string,
  code: string
): Promise<CompileLevelResult> {
  return gameFetch<CompileLevelResult>(
    `/api/v1/games/${encodeURIComponent(gameSlug)}/levels/${encodeURIComponent(
      levelIdOrSlug
    )}/compile`,
    {
      method: "POST",
      body: JSON.stringify({ code }),
    }
  );
}

export async function playGameLevel(
  gameSlug: string,
  levelIdOrSlug: string,
  code: string,
  transcript?: PlatformerTranscript
): Promise<PlayLevelResult> {
  return gameFetch<PlayLevelResult>(
    `/api/v1/games/${encodeURIComponent(gameSlug)}/levels/${encodeURIComponent(
      levelIdOrSlug
    )}/play`,
    {
      method: "POST",
      body: JSON.stringify({ code, transcript }),
    }
  );
}
