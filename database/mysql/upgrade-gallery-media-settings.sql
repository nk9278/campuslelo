-- CampusLelo: add Gallery, Media Library, Site Settings and Activity Log.
-- Safe to run more than once. Import in phpMyAdmin (Hostinger hPanel -> Databases -> phpMyAdmin) on the
-- existing database. A fresh install does not need this file: campuslelo.sql already includes these tables.

CREATE TABLE IF NOT EXISTS gallery_items (
  id         CHAR(36)     NOT NULL PRIMARY KEY,
  title      VARCHAR(255) NOT NULL,
  caption    TEXT         NULL,
  image_url  TEXT         NOT NULL,
  category   VARCHAR(80)  NULL,
  is_active  TINYINT(1)   NOT NULL DEFAULT 1,
  sort_order INT          NOT NULL DEFAULT 0,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_gallery_active (is_active, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS media_files (
  id          CHAR(36)     NOT NULL PRIMARY KEY,
  url         VARCHAR(500) NOT NULL,
  file_name   VARCHAR(255) NOT NULL,
  folder      VARCHAR(40)  NOT NULL DEFAULT 'misc',
  mime_type   VARCHAR(80)  NULL,
  size_bytes  INT          NULL,
  alt_text    VARCHAR(255) NULL,
  uploaded_by CHAR(36)     NULL,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_media_url (url),
  KEY idx_media_folder (folder, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS site_settings (
  setting_key   VARCHAR(100) NOT NULL PRIMARY KEY,
  setting_value TEXT         NULL,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS activity_log (
  id          CHAR(36)     NOT NULL PRIMARY KEY,
  actor_id    CHAR(36)     NULL,
  actor_email VARCHAR(255) NULL,
  action      VARCHAR(80)  NOT NULL,
  target      VARCHAR(255) NULL,
  details     TEXT         NULL,
  ip          VARCHAR(64)  NULL,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_activity_time (created_at),
  KEY idx_activity_actor (actor_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Exams: long-form content, FAQs and SEO data for exam pages (bulk import and import-from-link).
-- Safe to run more than once, on MySQL 8 and MariaDB alike.
SET @has_col := (SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'exams' AND COLUMN_NAME = 'details');
SET @ddl := IF(@has_col = 0, 'ALTER TABLE exams ADD COLUMN details JSON NULL AFTER exam_pattern', 'SELECT 1');
PREPARE add_exam_details FROM @ddl;
EXECUTE add_exam_details;
DEALLOCATE PREPARE add_exam_details;
