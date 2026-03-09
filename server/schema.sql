-- Media Smart Kids - MySQL Schema
-- Run this to create tables: mysql -u root -p your_database < server/schema.sql

CREATE DATABASE IF NOT EXISTS mtr_smart_learning;
USE mtr_smart_learning;

-- Access Keys
CREATE TABLE IF NOT EXISTS `keys` (
  id VARCHAR(64) PRIMARY KEY,
  `key` VARCHAR(128) NOT NULL UNIQUE,
  status ENUM('active', 'revoked') NOT NULL DEFAULT 'active',
  is_admin TINYINT(1) NOT NULL DEFAULT 0,
  owner VARCHAR(255) NULL,
  allowed_app_ids JSON NULL COMMENT 'Array of app ids; NULL = all apps',
  created_at BIGINT NOT NULL,
  INDEX idx_key (`key`),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Child Apps
CREATE TABLE IF NOT EXISTS `apps` (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  route_path VARCHAR(255) NOT NULL,
  source VARCHAR(512) NOT NULL DEFAULT '#',
  embed_mode ENUM('iframe', 'component') NOT NULL DEFAULT 'iframe',
  icon VARCHAR(32) NULL,
  cover_image LONGTEXT NULL COMMENT 'Base64 data URL',
  created_at BIGINT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
