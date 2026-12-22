CREATE TABLE postcards (
 id TEXT PRIMARY KEY NOT NULL,
 owner TEXT NOT NULL,
 payload TEXT NOT NULL,
 reply TEXT,
 created INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX postcards_created ON postcards(created);
--> statement-breakpoint
CREATE TABLE editions (
 region TEXT PRIMARY KEY NOT NULL,
 data TEXT NOT NULL,
 stamp INTEGER NOT NULL
);
