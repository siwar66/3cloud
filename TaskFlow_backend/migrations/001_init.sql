-- TaskFlow Database Schema
-- PostgreSQL 14+

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── USERS ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email         VARCHAR(255) UNIQUE NOT NULL,
    name          VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── TASKS ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tasks (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title       VARCHAR(500) NOT NULL,
    description TEXT,
    status      VARCHAR(20)  NOT NULL DEFAULT 'todo'
                CHECK (status IN ('todo', 'in_progress', 'done', 'archived')),
    priority    VARCHAR(20)  NOT NULL DEFAULT 'medium'
                CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    due_date    TIMESTAMPTZ,
    tags        TEXT[]       NOT NULL DEFAULT '{}',
    recurring   JSONB,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ─── SUBTASKS ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS subtasks (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id    UUID    NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    title      VARCHAR(500) NOT NULL,
    done       BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── USER SETTINGS ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_settings (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id               UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    theme                 VARCHAR(20)  NOT NULL DEFAULT 'system',
    density               VARCHAR(20)  NOT NULL DEFAULT 'comfortable',
    keyboard_shortcuts    BOOLEAN      NOT NULL DEFAULT TRUE,
    notifications_enabled BOOLEAN      NOT NULL DEFAULT TRUE,
    language              VARCHAR(10)  NOT NULL DEFAULT 'en',
    date_format           VARCHAR(20)  NOT NULL DEFAULT 'MM/dd/yyyy',
    time_format           VARCHAR(5)   NOT NULL DEFAULT '24h',
    default_priority      VARCHAR(20)  NOT NULL DEFAULT 'medium',
    task_view_mode        VARCHAR(20)  NOT NULL DEFAULT 'list',
    sound_enabled         BOOLEAN      NOT NULL DEFAULT FALSE,
    auto_archive_completed BOOLEAN     NOT NULL DEFAULT FALSE,
    auto_archive_days     INTEGER      NOT NULL DEFAULT 7,
    week_starts_on        INTEGER      NOT NULL DEFAULT 1,
    working_days          INTEGER[]    NOT NULL DEFAULT '{1,2,3,4,5}',
    working_hours_start   VARCHAR(5)   NOT NULL DEFAULT '09:00',
    working_hours_end     VARCHAR(5)   NOT NULL DEFAULT '18:00',
    reminder_defaults     JSONB        NOT NULL DEFAULT '{"enabled":false,"minutesBefore":30}',
    task_filters          JSONB        NOT NULL DEFAULT '{"showCompleted":true,"showArchived":false,"defaultSort":"createdAt","defaultSortOrder":"desc"}',
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ─── INDEXES ─────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_tasks_user_id   ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status    ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_priority  ON tasks(priority);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date  ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_subtasks_task_id ON subtasks(task_id);

-- ─── AUTO updated_at TRIGGER ─────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE TRIGGER trg_tasks_updated_at
    BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE TRIGGER trg_settings_updated_at
    BEFORE UPDATE ON user_settings
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
