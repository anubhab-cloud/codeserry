CREATE TABLE IF NOT EXISTS dojo_sessions (
    id TEXT PRIMARY KEY, learner TEXT NOT NULL, version INTEGER NOT NULL, revision INTEGER NOT NULL DEFAULT 0,
    state TEXT NOT NULL DEFAULT 'confused', evidence TEXT, history TEXT NOT NULL DEFAULT '[]',
    UNIQUE(learner, version)
);
CREATE TABLE IF NOT EXISTS mastery_attempts (
    id TEXT PRIMARY KEY, learner TEXT NOT NULL, session TEXT NOT NULL REFERENCES dojo_sessions(id),
    version INTEGER NOT NULL, variant TEXT NOT NULL, outcome TEXT, created INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS mastery_active ON mastery_attempts(learner, version) WHERE outcome IS NULL;
CREATE TABLE IF NOT EXISTS mastery_records (
    learner TEXT NOT NULL, topic TEXT NOT NULL, version INTEGER NOT NULL, evidence TEXT NOT NULL REFERENCES mastery_attempts(id),
    verified_at INTEGER NOT NULL, PRIMARY KEY (learner, topic, version)
);
CREATE TABLE IF NOT EXISTS arena_entries (
    id TEXT PRIMARY KEY, learner TEXT NOT NULL, challenge TEXT NOT NULL, version INTEGER NOT NULL,
    pseudonym TEXT NOT NULL, started INTEGER NOT NULL, deadline INTEGER NOT NULL,
    submitted INTEGER, cases INTEGER, UNIQUE(learner, challenge, version)
);
CREATE TABLE IF NOT EXISTS reward_events (
    learner TEXT NOT NULL, event TEXT NOT NULL, version INTEGER NOT NULL, xp INTEGER NOT NULL,
    PRIMARY KEY (learner, event, version)
);
CREATE INDEX IF NOT EXISTS arena_scores ON arena_entries(challenge, version, cases DESC, submitted);
