CREATE DATABASE IF NOT EXISTS exam_platform;
USE exam_platform;

-- ADMINS
CREATE TABLE admins (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TEACHERS
-- Email format enforced at app level: firstname.lastname@ciu.edu.tr
CREATE TABLE teachers (
    teacher_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- STUDENTS
-- student_number: 8-digit unique number auto-extracted from CIU student email
-- Email format enforced at app level: 12345678@student.ciu.edu.tr
CREATE TABLE students (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    student_number CHAR(8) UNIQUE NOT NULL,       -- extracted from email prefix
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    group_name VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- EXAMS
-- exam_password: teacher-set access code students must enter before starting
-- subject: top-level label shown on student dashboard exam list
CREATE TABLE exams (
    exam_id INT AUTO_INCREMENT PRIMARY KEY,
    teacher_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    subject VARCHAR(100),                          -- e.g. Physics, Mathematics
    exam_password VARCHAR(100),                    -- access code for exam entry gate
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL,
    duration_minutes INT NOT NULL,
    status ENUM('draft','published') DEFAULT 'draft',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (teacher_id)
        REFERENCES teachers(teacher_id)
        ON DELETE CASCADE
);

-- QUESTIONS
-- question_order: controls the sequence questions appear in during exam session
-- subject_tag, topic_tag, difficulty: metadata for filtering and future features
-- expected_time_mins: used to validate total exam duration
CREATE TABLE questions (
    question_id INT AUTO_INCREMENT PRIMARY KEY,
    exam_id INT NOT NULL,
    question_text TEXT NOT NULL,
    question_order INT NOT NULL DEFAULT 1,
    points INT NOT NULL DEFAULT 5,
    subject_tag VARCHAR(100),                      -- e.g. Physics
    topic_tag VARCHAR(100),                        -- e.g. Optics, Mechanics
    difficulty ENUM('easy','medium','hard') DEFAULT 'medium',
    expected_time_mins INT DEFAULT 2,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (exam_id)
        REFERENCES exams(exam_id)
        ON DELETE CASCADE
);

-- OPTIONS (answer choices A, B, C, D)
CREATE TABLE options (
    option_id INT AUTO_INCREMENT PRIMARY KEY,
    question_id INT NOT NULL,
    option_label CHAR(1) NOT NULL,                 -- A, B, C, D
    option_text TEXT NOT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,

    FOREIGN KEY (question_id)
        REFERENCES questions(question_id)
        ON DELETE CASCADE
);

-- SUBMISSIONS
-- attempt_locked: TRUE once student clicks Start — blocks second attempts
-- time_started: used to enforce duration limit server-side
CREATE TABLE submissions (
    submission_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    exam_id INT NOT NULL,
    attempt_locked BOOLEAN NOT NULL DEFAULT FALSE, -- TRUE = session started, no re-entry
    time_started DATETIME,
    submitted_at TIMESTAMP NULL,
    total_score INT DEFAULT 0,
    is_submitted BOOLEAN NOT NULL DEFAULT FALSE,

    UNIQUE(student_id, exam_id),                   -- one attempt per student per exam

    FOREIGN KEY (student_id)
        REFERENCES students(student_id)
        ON DELETE CASCADE,

    FOREIGN KEY (exam_id)
        REFERENCES exams(exam_id)
        ON DELETE CASCADE
);

-- ANSWERS
-- Records each student's selected option per question
CREATE TABLE answers (
    answer_id INT AUTO_INCREMENT PRIMARY KEY,
    submission_id INT NOT NULL,
    question_id INT NOT NULL,
    selected_option_id INT NOT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,     -- denormalized for fast grading queries

    FOREIGN KEY (submission_id)
        REFERENCES submissions(submission_id)
        ON DELETE CASCADE,

    FOREIGN KEY (question_id)
        REFERENCES questions(question_id)
        ON DELETE CASCADE,

    FOREIGN KEY (selected_option_id)
        REFERENCES options(option_id)
);

-- STUDENT LOGINS
CREATE TABLE student_logins (
    login_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    login_time DATETIME NOT NULL,
    logout_time DATETIME,

    FOREIGN KEY (student_id)
        REFERENCES students(student_id)
        ON DELETE CASCADE
);

-- QUESTION AUDITS
CREATE TABLE question_audits (
    audit_id INT AUTO_INCREMENT PRIMARY KEY,
    question_id INT NOT NULL,
    edited_by_teacher_id INT NOT NULL,
    edit_time DATETIME NOT NULL,
    old_question_text TEXT,
    new_question_text TEXT,
    old_points INT,
    new_points INT,

    FOREIGN KEY (question_id)
        REFERENCES questions(question_id)
        ON DELETE CASCADE,

    FOREIGN KEY (edited_by_teacher_id)
        REFERENCES teachers(teacher_id)
);

-- EXAM REPORTS
CREATE TABLE exam_reports (
    report_id INT AUTO_INCREMENT PRIMARY KEY,
    exam_id INT NOT NULL,
    generated_by_admin_id INT NOT NULL,
    generated_at DATETIME NOT NULL,
    average_score FLOAT,
    total_students INT,
    pass_rate FLOAT,

    FOREIGN KEY (exam_id)
        REFERENCES exams(exam_id),

    FOREIGN KEY (generated_by_admin_id)
        REFERENCES admins(admin_id)
);

-- PASSWORD RESET (6-digit code by email; used by auth/password_reset_*.php)
CREATE TABLE password_resets (
    reset_id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(150) NOT NULL,
    user_role VARCHAR(20) NOT NULL,
    code_hash TEXT NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email_expires (email, expires_at)
);

-- 1. Passing grade per exam
ALTER TABLE exams ADD COLUMN passing_grade FLOAT NOT NULL DEFAULT 50.0 AFTER duration_minutes;

-- 2. Shuffle data stored per submission
ALTER TABLE submissions ADD COLUMN question_order TEXT NULL AFTER exam_id;
ALTER TABLE submissions ADD COLUMN option_orders TEXT NULL AFTER question_order;

-- 3. Photo capture storage
CREATE TABLE IF NOT EXISTS exam_photos (
    photo_id INT AUTO_INCREMENT PRIMARY KEY,
    submission_id INT NOT NULL,
    photo_path VARCHAR(255) NOT NULL,
    captured_at DATETIME NOT NULL,
    FOREIGN KEY (submission_id) REFERENCES submissions(submission_id) ON DELETE CASCADE
);

-- ============================================================
-- ALTER STATEMENTS (run these if the DB already exists)
-- ============================================================
-- If you already have password_resets but only (email, user_role, code_hash), add:
-- ALTER TABLE password_resets ADD COLUMN expires_at DATETIME NULL AFTER code_hash;
-- ALTER TABLE password_resets ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
-- Then request a new code (old rows without expires_at will not validate).
-- Optional: DROP TABLE IF EXISTS password_reset_tokens;
-- Optional: DROP TABLE IF EXISTS password_reset_codes;
-- ALTER TABLE students ADD COLUMN student_number CHAR(8) UNIQUE NOT NULL AFTER student_id;
-- ALTER TABLE exams ADD COLUMN exam_password VARCHAR(100) AFTER description;
-- ALTER TABLE exams ADD COLUMN subject VARCHAR(100) AFTER title;
-- ALTER TABLE exams ADD COLUMN status ENUM('draft','published') DEFAULT 'draft' AFTER duration_minutes;
-- ALTER TABLE questions ADD COLUMN question_order INT NOT NULL DEFAULT 1 AFTER exam_id;
-- ALTER TABLE questions ADD COLUMN subject_tag VARCHAR(100) AFTER points;
-- ALTER TABLE questions ADD COLUMN topic_tag VARCHAR(100) AFTER subject_tag;
-- ALTER TABLE questions ADD COLUMN difficulty ENUM('easy','medium','hard') DEFAULT 'medium' AFTER topic_tag;
-- ALTER TABLE questions ADD COLUMN expected_time_mins INT DEFAULT 2 AFTER difficulty;
-- ALTER TABLE submissions ADD COLUMN attempt_locked BOOLEAN NOT NULL DEFAULT FALSE AFTER exam_id;
-- ALTER TABLE submissions ADD COLUMN time_started DATETIME AFTER attempt_locked;
-- ALTER TABLE submissions ADD COLUMN is_submitted BOOLEAN NOT NULL DEFAULT FALSE AFTER total_score;
-- ALTER TABLE options ADD COLUMN option_label CHAR(1) NOT NULL AFTER question_id;
-- ALTER TABLE answers ADD COLUMN is_correct BOOLEAN NOT NULL DEFAULT FALSE AFTER selected_option_id;
