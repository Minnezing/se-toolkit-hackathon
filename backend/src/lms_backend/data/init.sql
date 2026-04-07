-- Assignment Deadline Manager — Database Initialization

-- User: registered users
CREATE TABLE IF NOT EXISTS "user" (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    display_name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Course: subjects/classes that have assignments
CREATE TABLE IF NOT EXISTS course (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    color VARCHAR(7) NOT NULL DEFAULT '#3b82f6',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Assignment: tasks with deadlines for each course
CREATE TABLE IF NOT EXISTS assignment (
    id SERIAL PRIMARY KEY,
    course_id INTEGER NOT NULL REFERENCES course(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    due_date TIMESTAMP NOT NULL,
    max_score DOUBLE PRECISION NOT NULL DEFAULT 100,
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    priority INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Seed default user with one course
-- Password: "password123" (hashed with bcrypt, rounds=12)
INSERT INTO "user" (email, password_hash, display_name) VALUES
    ('demo@demo.com', '$2b$12$LJ3m4ys1Lk0MlDx3Gd5y4uOKqGv5g0Vz6s4Xv7k8qN9mJ2pR5tW6e', 'Demo User');

INSERT INTO course (user_id, name, color)
    SELECT id, 'Software Engineering Toolkit', '#3b82f6' FROM "user" WHERE email = 'demo@demo.com';
