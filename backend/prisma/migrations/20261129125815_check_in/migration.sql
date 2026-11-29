-- CreateTable
CREATE TABLE "check_in_question" (
    "id" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "check_in_question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "check_in_option" (
    "id" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL DEFAULT false,
    "isNotSure" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "check_in_option_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "check_in" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "wave" TEXT NOT NULL,
    "closeness" INTEGER NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "check_in_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "check_in_answer" (
    "id" TEXT NOT NULL,
    "checkInId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "optionId" TEXT NOT NULL,

    CONSTRAINT "check_in_answer_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "check_in_question_isPublished_sortOrder_idx" ON "check_in_question"("isPublished", "sortOrder");

-- CreateIndex
CREATE INDEX "check_in_option_questionId_idx" ON "check_in_option"("questionId");

-- CreateIndex
CREATE UNIQUE INDEX "check_in_userId_wave_key" ON "check_in"("userId", "wave");

-- CreateIndex
CREATE UNIQUE INDEX "check_in_answer_checkInId_questionId_key" ON "check_in_answer"("checkInId", "questionId");

-- AddForeignKey
ALTER TABLE "check_in_option" ADD CONSTRAINT "check_in_option_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "check_in_question"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "check_in" ADD CONSTRAINT "check_in_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "check_in_answer" ADD CONSTRAINT "check_in_answer_checkInId_fkey" FOREIGN KEY ("checkInId") REFERENCES "check_in"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "check_in_answer" ADD CONSTRAINT "check_in_answer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "check_in_question"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "check_in_answer" ADD CONSTRAINT "check_in_answer_optionId_fkey" FOREIGN KEY ("optionId") REFERENCES "check_in_option"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
