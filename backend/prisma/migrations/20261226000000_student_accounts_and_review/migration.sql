ALTER TABLE "user"
    ADD COLUMN "username" TEXT,
    ADD COLUMN "school" TEXT,
    ADD COLUMN "grade" TEXT,
    ADD COLUMN "isAdmin" BOOLEAN NOT NULL DEFAULT false;

CREATE UNIQUE INDEX "user_username_key" ON "user"("username");
ALTER TABLE "observation" ADD COLUMN "reviewedAt" TIMESTAMP(3);
