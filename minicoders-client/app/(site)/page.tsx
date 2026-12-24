import type { Metadata } from "next";

import { AstaSection } from "@/components/home/asta-section";
import { CodingPlayground } from "@/components/home/coding-playground";
import { CreateGallery } from "@/components/home/create-gallery";
import { FinalCta } from "@/components/home/final-cta";
import { GamesShowcase } from "@/components/home/games-showcase";
import { HeroSection } from "@/components/home/hero-section";
import { LearningJourney } from "@/components/home/learning-journey";

const BRAND = "MiniCoders";

export const metadata: Metadata = {
  title: `${BRAND} – Learn Programming by Playing`,
  description:
    "A fun place where kids learn programming by playing games, solving problems and joining contests.",
};

export default function HomePage() {
  return (
    <main>
      {/* 1. HERO (unchanged) */}
      <HeroSection />

      {/* 2. Interactive coding experience */}
      <CodingPlayground />

      {/* 3. Learning journey */}
      <LearningJourney />

      {/* 4. Learn through games */}
      <GamesShowcase />

      {/* 5. Things you can create */}
      <CreateGallery />

      {/* 6. Meet ASTA */}
      <AstaSection />

      {/* 7. Final CTA */}
      <FinalCta />
    </main>
  );
}
