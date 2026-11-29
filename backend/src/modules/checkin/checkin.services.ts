import { prisma } from "../../common/db/db.js";
import ApiError from "../../common/utils/api-error.js";

// Change to e.g. "endline" to run the post-test; everyone can then submit again
export const ACTIVE_WAVE = "baseline";

const CLOSENESS_MIN = 1;
const CLOSENESS_MAX = 5;

function isUniqueViolation(err: unknown): boolean {
    return typeof err === "object" && err !== null && (err as { code?: string }).code === "P2002";
}

export async function getCheckIn(userId: string) {
    const done = await prisma.checkIn.findUnique({
        where: { userId_wave: { userId, wave: ACTIVE_WAVE } },
        select: { submittedAt: true },
    });

    if (done) {
        return {
            wave: ACTIVE_WAVE,
            status: "DONE" as const,
            submittedAt: done.submittedAt,
            questions: [],
        };
    }

    // isCorrect and isNotSure are never sent to the client
    const questions = await prisma.checkInQuestion.findMany({
        where: { isPublished: true },
        orderBy: { sortOrder: "asc" },
        select: {
            id: true,
            text: true,
            options: {
                orderBy: { sortOrder: "asc" },
                select: { id: true, text: true },
            },
        },
    });

    return {
        wave: ACTIVE_WAVE,
        status: "PENDING" as const,
        submittedAt: null,
        questions,
    };
}

interface SubmitCheckInInput {
    userId: string;
    answers: { questionId: string; optionId: string }[];
    closeness: number;
}

export async function submitCheckIn({ userId, answers, closeness }: SubmitCheckInInput) {
    if (!Number.isInteger(closeness) || closeness < CLOSENESS_MIN || closeness > CLOSENESS_MAX) {
        throw ApiError.badRequest("Closeness must be a whole number from 1 to 5");
    }

    const questions = await prisma.checkInQuestion.findMany({
        where: { isPublished: true },
        select: { id: true, options: { select: { id: true } } },
    });

    if (questions.length === 0) {
        throw ApiError.badRequest("No check-in is available right now");
    }

    const validOptions = new Map(questions.map((q) => [q.id, new Set(q.options.map((o) => o.id))]));
    const answered = new Set<string>();

    for (const a of answers) {
        const options = validOptions.get(a.questionId);

        if (!options) throw ApiError.badRequest("Unknown question");
        if (!options.has(a.optionId)) throw ApiError.badRequest("Invalid option for a question");
        if (answered.has(a.questionId)) throw ApiError.badRequest("A question was answered twice");

        answered.add(a.questionId);
    }

    if (answered.size !== questions.length) {
        throw ApiError.badRequest("Please answer every question");
    }

    try {
        return await prisma.checkIn.create({
            data: {
                userId,
                wave: ACTIVE_WAVE,
                closeness,
                answers: {
                    create: answers.map((a) => ({
                        questionId: a.questionId,
                        optionId: a.optionId,
                    })),
                },
            },
            select: { id: true, submittedAt: true },
        });
    } catch (err) {
        if (isUniqueViolation(err)) {
            throw ApiError.conflict("You have already submitted this check-in");
        }
        throw err;
    }
}