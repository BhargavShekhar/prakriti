import { prisma } from "../src/common/db/db.js";

async function main() {
  // 1. Create packs
  const varanasi = await prisma.pack.upsert({
    where: { slug: "varanasi" },
    update: {},
    create: {
      name: "Varanasi",
      slug: "varanasi",
      description: "Explore the river ecosystems of Varanasi.",
      location: "Varanasi",
      isPublished: true,
    },
  });

  const mountain = await prisma.pack.upsert({
    where: { slug: "mountain" },
    update: {},
    create: {
      name: "Mountain",
      slug: "mountain",
      description: "Explore mountain ecosystems.",
      location: "Himalayas",
      isPublished: true,
    },
  });

  // 2. Create terrains
  const terrainData = [
    { id: "river", name: "River", slug: "river" },
    { id: "forest", name: "Forest", slug: "forest" },
    { id: "mountain", name: "Mountain", slug: "mountain" },
    { id: "grassland", name: "Grassland", slug: "grassland" },
  ];

  for (const terrain of terrainData) {
    await prisma.terrain.upsert({
      where: { slug: terrain.slug },
      update: {},
      create: terrain,
    });
  }

  // 3. Associate terrains with packs
  const river = await prisma.terrain.findUniqueOrThrow({ where: { slug: "river" } });
  const forest = await prisma.terrain.findUniqueOrThrow({ where: { slug: "forest" } });
  const mountainTerrain = await prisma.terrain.findUniqueOrThrow({ where: { slug: "mountain" } });
  const grassland = await prisma.terrain.findUniqueOrThrow({ where: { slug: "grassland" } });

  const packTerrains = [
    { packId: varanasi.id, terrainId: river.id },
    { packId: varanasi.id, terrainId: forest.id },
    { packId: varanasi.id, terrainId: grassland.id },
    { packId: mountain.id, terrainId: mountainTerrain.id },
    { packId: mountain.id, terrainId: forest.id },
    { packId: mountain.id, terrainId: grassland.id },
  ];

  for (const relation of packTerrains) {
    await prisma.packTerrain.upsert({
      where: { packId_terrainId: relation },
      update: {},
      create: relation,
    });
  }

  // 4. Create questions (no `type` field anymore)
  const questions = [
    {
      id: "question-001",
      text: "Why can the same kind of plant look different in different habitats?",
      terrainId: forest.id,
      points: 10,
      options: [
        { id: "option-001", text: "Different environmental conditions", isCorrect: true },
        { id: "option-002", text: "Someone painted it", isCorrect: false },
        { id: "option-003", text: "Plants never change", isCorrect: false },
      ],
    },
    {
      id: "question-002",
      text: "What is one important role of rivers in an ecosystem?",
      terrainId: river.id,
      points: 10,
      options: [
        { id: "option-004", text: "Providing water and habitats", isCorrect: true },
        { id: "option-005", text: "Creating deserts", isCorrect: false },
        { id: "option-006", text: "Stopping plant growth", isCorrect: false },
      ],
    },
    {
      id: "question-003",
      text: "How does altitude affect mountain vegetation?",
      terrainId: mountainTerrain.id,
      points: 10,
      options: [
        { id: "option-007", text: "It can change temperature and growing conditions", isCorrect: true },
        { id: "option-008", text: "It has no effect", isCorrect: false },
        { id: "option-009", text: "It makes all plants identical", isCorrect: false },
      ],
    },
  ];

  for (const question of questions) {
    const { options, ...questionData } = question;

    // Scalars only here; mixing terrainId with nested `options.create` is what Prisma rejected
    await prisma.question.upsert({
      where: { id: question.id },
      update: {},
      create: { ...questionData, isPublished: true },
    });

    for (const [index, option] of options.entries()) {
      await prisma.questionOption.upsert({
        where: { id: option.id },
        update: { sortOrder: index + 1 },
        create: { ...option, questionId: question.id, sortOrder: index + 1 },
      });
    }
  }

  // 5. Associate questions with packs
  const packQuestions = [
    { packId: varanasi.id, questionId: "question-001", sortOrder: 1 },
    { packId: mountain.id, questionId: "question-001", sortOrder: 1 },
    { packId: varanasi.id, questionId: "question-002", sortOrder: 2 },
    { packId: mountain.id, questionId: "question-003", sortOrder: 2 },
  ];

  for (const relation of packQuestions) {
    await prisma.packQuestion.upsert({
      where: {
        packId_questionId: { packId: relation.packId, questionId: relation.questionId },
      },
      update: { sortOrder: relation.sortOrder },
      create: relation,
    });
  }

  // 6. Check-in (research) questions. Placeholders: replace with the real set
  const opt = (
    id: string,
    text: string,
    sortOrder: number,
    flags: { isCorrect?: boolean; isNotSure?: boolean } = {}
  ) => ({
    id,
    text,
    sortOrder,
    isCorrect: flags.isCorrect ?? false,
    isNotSure: flags.isNotSure ?? false,
  });

  const checkInQuestions = [
    {
      id: "checkin-001",
      text: "Why can the same kind of plant look different at higher places?",
      sortOrder: 1,
      options: [
        opt("checkin-001-a", "Colder, windier conditions", 1, { isCorrect: true }),
        opt("checkin-001-b", "Someone painted it", 2),
        opt("checkin-001-c", "Not sure", 3, { isNotSure: true }),
      ],
    },
    {
      id: "checkin-002",
      text: "What is one important role of rivers in an ecosystem?",
      sortOrder: 2,
      options: [
        opt("checkin-002-a", "Providing water and habitats", 1, { isCorrect: true }),
        opt("checkin-002-b", "Creating deserts", 2),
        opt("checkin-002-c", "Not sure", 3, { isNotSure: true }),
      ],
    },
    {
      id: "checkin-003",
      text: "How does altitude affect mountain vegetation?",
      sortOrder: 3,
      options: [
        opt("checkin-003-a", "It can change temperature and growing conditions", 1, { isCorrect: true }),
        opt("checkin-003-b", "It has no effect", 2),
        opt("checkin-003-c", "Not sure", 3, { isNotSure: true }),
      ],
    },
  ];

  for (const q of checkInQuestions) {
    const { options, ...data } = q;

    await prisma.checkInQuestion.upsert({
      where: { id: q.id },
      update: {},
      create: { ...data, isPublished: true },
    });

    for (const o of options) {
      await prisma.checkInOption.upsert({
        where: { id: o.id },
        update: {},
        create: { ...o, questionId: q.id },
      });
    }
  }

  console.log("Database seeded successfully!");
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });