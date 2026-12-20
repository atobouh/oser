CREATE TABLE learning (
  user_id TEXT PRIMARY KEY REFERENCES user(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  data TEXT NOT NULL
);

CREATE TABLE comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  exercise TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 2000),
  created INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX thread ON comments(exercise, id DESC);
CREATE INDEX author ON comments(user_id);

CREATE TABLE reports (
  comment_id INTEGER NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  created INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (comment_id,user_id)
);
CREATE TABLE moderators (
  user_id TEXT PRIMARY KEY REFERENCES user(id) ON DELETE CASCADE
);
