CREATE TABLE ide_workspaces (
  user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  item TEXT NOT NULL,
  version INTEGER NOT NULL CHECK (version > 0),
  data TEXT NOT NULL,
  bytes INTEGER NOT NULL,
  PRIMARY KEY (user_id, item)
);
