CREATE TABLE "ganga_campaign" (
    "userId" TEXT PRIMARY KEY REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "revision" INTEGER NOT NULL,
    "projects" TEXT[] NOT NULL,
    "collected" INTEGER[] NOT NULL
);
