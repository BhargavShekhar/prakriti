import { writeFileSync } from "node:fs";
import { prisma } from "../src/common/db/db.js";

async function main() {
  const rows = await prisma.checkInAnswer.findMany({
    orderBy: { checkIn: { submittedAt: "asc" } },
    select: {
      checkIn: { select: { userId: true, wave: true, closeness: true, submittedAt: true } },
      question: { select: { id: true, text: true } },
      option: { select: { text: true, isCorrect: true, isNotSure: true } },
    },
  });

  const esc = (v: unknown) => `"${String(v).replaceAll('"', '""')}"`;
  const header = [
    "user_id", "wave", "submitted_at", "closeness",
    "question_id", "question", "answer", "is_correct", "is_not_sure",
  ];

  const lines = rows.map((r) =>
    [
      r.checkIn.userId, r.checkIn.wave, r.checkIn.submittedAt.toISOString(), r.checkIn.closeness,
      r.question.id, r.question.text, r.option.text, r.option.isCorrect, r.option.isNotSure,
    ].map(esc).join(",")
  );

  writeFileSync("check-ins.csv", [header.join(","), ...lines].join("\n"));
  console.log(`Wrote ${rows.length} rows to check-ins.csv`);
}

main()
  .catch((error) => {
    console.error("Export failed:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());