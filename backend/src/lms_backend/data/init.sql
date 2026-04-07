-- Assignment Deadline Manager — Database Initialization

-- Course: subjects/classes that have assignments
CREATE TABLE IF NOT EXISTS course (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    color VARCHAR(7) NOT NULL DEFAULT '#3b82f6',  -- hex color for UI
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
    status VARCHAR(50) NOT NULL DEFAULT 'pending',  -- pending, in_progress, submitted, completed, overdue
    priority INTEGER NOT NULL DEFAULT 0,  -- 0-10, higher = more important
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Seed some sample courses for immediate usability
INSERT INTO course (name, color) VALUES 
    ('Python Programming', '#3b82f6'),
    ('Web Development', '#22c55e'),
    ('Database Systems', '#f59e0b'),
    ('Software Engineering', '#ef4444');
