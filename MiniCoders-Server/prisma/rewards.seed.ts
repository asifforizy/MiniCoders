import type { PrismaClient } from "./generated/prisma/client";

export const REWARD_ITEMS = [
  {
    slug: "neon-avatar-frame",
    name: "Neon Avatar Frame",
    description: "A glowing frame that makes your profile pop in the rankings.",
    cost: 50,
    icon: "sparkles",
    category: "avatar",
    sortOrder: 10,
  },
  {
    slug: "treasure-hunter-badge",
    name: "Treasure Hunter Badge",
    description: "Show everyone that you found the lost treasure.",
    cost: 80,
    icon: "gem",
    category: "badge",
    sortOrder: 20,
  },
  {
    slug: "golden-hero-skin",
    name: "Golden Hero Skin",
    description: "A shiny golden look for Mira on your next adventure.",
    cost: 120,
    icon: "crown",
    category: "cosmetic",
    sortOrder: 30,
  },
  {
    slug: "rocket-theme",
    name: "Rocket Theme",
    description: "Launch your dashboard into orbit with a space-inspired theme.",
    cost: 200,
    icon: "rocket",
    category: "theme",
    sortOrder: 40,
  },
  {
    slug: "mystery-treasure-chest",
    name: "Mystery Treasure Chest",
    description: "A surprise collectible for only the boldest adventurers.",
    cost: 300,
    icon: "package",
    category: "special",
    sortOrder: 50,
  },
  {
    slug: "coding-legend-frame",
    name: "Coding Legend Frame",
    description: "The rarest frame in MiniCoders. Reserved for true legends.",
    cost: 500,
    icon: "trophy",
    category: "avatar",
    sortOrder: 60,
  },
];

export const seedRewards = async (prisma: PrismaClient) => {
  for (const item of REWARD_ITEMS) {
    await prisma.rewardItem.upsert({
      where: { slug: item.slug },
      update: { ...item, isActive: true },
      create: { ...item, isActive: true },
    });

    console.log(`Seeded reward item: ${item.name}`);
  }

  await prisma.rewardItem.updateMany({
    where: { slug: { notIn: REWARD_ITEMS.map((item) => item.slug) } },
    data: { isActive: false },
  });

  console.log(`Reward seed complete: ${REWARD_ITEMS.length} items ready.`);
};
