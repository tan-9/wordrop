CREATE DATABASE IF NOT EXISTS wordvault CHARACTER SET utf8mb4;
USE wordvault;

CREATE TABLE IF NOT EXISTS baseline_rounds (
    round_id CHAR(32) PRIMARY KEY,
    generator_version VARCHAR(50) NOT NULL,
    started_at_utc DATETIME(3) NOT NULL,
    duration_seconds SMALLINT UNSIGNED NOT NULL,
    board JSON NOT NULL,
    seed_words JSON NOT NULL,
    player_count SMALLINT UNSIGNED NOT NULL,
    unique_words JSON NOT NULL,
    INDEX baseline_by_generator (generator_version, started_at_utc)
);

CREATE TABLE IF NOT EXISTS player_ledger (
    player_id CHAR(36) NOT NULL,
    round_id CHAR(32) NOT NULL,
    player_name VARCHAR(100) NOT NULL,
    completed_at_utc DATETIME(3) NOT NULL,
    score INT UNSIGNED NOT NULL,
    word_count INT UNSIGNED NOT NULL,
    words JSON NOT NULL,
    best_word VARCHAR(36) NULL,
    best_word_points SMALLINT UNSIGNED NULL,
    left_early BOOLEAN NOT NULL,
    PRIMARY KEY (player_id, round_id),
    INDEX ledger_by_player (player_id, completed_at_utc)
);

CREATE TABLE IF NOT EXISTS baseline_players (
    round_id CHAR(32) NOT NULL,
    player_id CHAR(64) NOT NULL,
    score INT UNSIGNED NOT NULL,
    left_early BOOLEAN NOT NULL,
    PRIMARY KEY (round_id, player_id)
);

CREATE TABLE IF NOT EXISTS baseline_submissions (
    round_id CHAR(32) NOT NULL,
    player_id CHAR(64) NOT NULL,
    submission_number SMALLINT UNSIGNED NOT NULL,
    word VARCHAR(36) NOT NULL,
    points SMALLINT UNSIGNED NOT NULL,
    elapsed_ms INT UNSIGNED NOT NULL,
    PRIMARY KEY (round_id, player_id, submission_number)
);

CREATE TABLE IF NOT EXISTS baseline_solutions (
    round_id CHAR(32) NOT NULL,
    dictionary_version VARCHAR(30) NOT NULL,
    solver_version VARCHAR(30) NOT NULL,
    words JSON NOT NULL,
    word_count INT UNSIGNED NOT NULL,
    PRIMARY KEY (round_id, dictionary_version, solver_version)
);
