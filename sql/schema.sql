-- ================================================================
-- CommonBiz Database Schema
-- SaaS Shared DB — every table uses main_id as tenant identifier
-- ================================================================

CREATE DATABASE IF NOT EXISTS commonbussiness CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE commonbussiness;

-- ================================================================
-- cb_main: Tenant registry (one row per business/website)
-- ================================================================
CREATE TABLE IF NOT EXISTS cb_main (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  business_name VARCHAR(255) NOT NULL,
  owner_name    VARCHAR(255) NOT NULL,
  owner_email   VARCHAR(255) NOT NULL UNIQUE,
  owner_phone   VARCHAR(20),
  address       TEXT,
  logo          VARCHAR(255),
  website       VARCHAR(255),
  status        TINYINT DEFAULT 1 COMMENT '1=active, 0=inactive',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_owner_email (owner_email)
) ENGINE=InnoDB;

-- ================================================================
-- cb_users: Admin users per tenant
-- ================================================================
CREATE TABLE IF NOT EXISTS cb_users (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  main_id    INT NOT NULL,
  name       VARCHAR(255) NOT NULL,
  email      VARCHAR(255) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  role       ENUM('superadmin','admin','editor') DEFAULT 'admin',
  status     TINYINT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (main_id) REFERENCES cb_main(id) ON DELETE CASCADE,
  INDEX idx_main_id (main_id),
  INDEX idx_email (email)
) ENGINE=InnoDB;

-- ================================================================
-- cb_settings: Per-tenant site settings & theme config
-- ================================================================
CREATE TABLE IF NOT EXISTS cb_settings (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  main_id          INT NOT NULL,
  theme            VARCHAR(20) DEFAULT 'white-blue' COMMENT 'white-blue | gray-red',
  primary_color    VARCHAR(7)  DEFAULT '#1d4ed8',
  whatsapp_number  VARCHAR(20),
  contact_email    VARCHAR(255),
  contact_phone    VARCHAR(20),
  contact_address  TEXT,
  facebook_url     VARCHAR(255),
  twitter_url      VARCHAR(255),
  linkedin_url     VARCHAR(255),
  instagram_url    VARCHAR(255),
  youtube_url      VARCHAR(255),
  meta_title       VARCHAR(255),
  meta_description TEXT,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (main_id) REFERENCES cb_main(id) ON DELETE CASCADE,
  UNIQUE KEY uq_main_id (main_id)
) ENGINE=InnoDB;

-- ================================================================
-- cb_banners: Homepage banner slides
-- ================================================================
CREATE TABLE IF NOT EXISTS cb_banners (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  main_id     INT NOT NULL,
  title       VARCHAR(255) NOT NULL,
  subtitle    VARCHAR(255),
  description TEXT,
  image       VARCHAR(255),
  cta_text    VARCHAR(100),
  cta_link    VARCHAR(255),
  sort_order  INT DEFAULT 0,
  status      TINYINT DEFAULT 1 COMMENT '1=active, 0=inactive',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (main_id) REFERENCES cb_main(id) ON DELETE CASCADE,
  INDEX idx_main_id (main_id)
) ENGINE=InnoDB;

-- ================================================================
-- cb_about: About section content
-- ================================================================
CREATE TABLE IF NOT EXISTS cb_about (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  main_id          INT NOT NULL,
  heading          VARCHAR(255),
  subheading       VARCHAR(255),
  description      TEXT,
  description2     TEXT,
  image            VARCHAR(255),
  stats_clients    INT DEFAULT 0,
  stats_projects   INT DEFAULT 0,
  stats_years      INT DEFAULT 0,
  stats_countries  INT DEFAULT 0,
  cta_text         VARCHAR(100),
  cta_link         VARCHAR(255),
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (main_id) REFERENCES cb_main(id) ON DELETE CASCADE,
  UNIQUE KEY uq_main_id (main_id)
) ENGINE=InnoDB;

-- ================================================================
-- cb_services: Services / Products
-- ================================================================
CREATE TABLE IF NOT EXISTS cb_services (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  main_id           INT NOT NULL,
  slug              VARCHAR(255) NOT NULL,
  title             VARCHAR(255) NOT NULL,
  short_description TEXT,
  full_description  TEXT,
  image             VARCHAR(255),
  icon              VARCHAR(10),
  features          JSON COMMENT 'Array of feature strings',
  benefits          JSON COMMENT 'Array of benefit strings',
  process_steps     JSON COMMENT 'Array of {step, title, description} objects',
  sort_order        INT DEFAULT 0,
  status            TINYINT DEFAULT 1,
  created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (main_id) REFERENCES cb_main(id) ON DELETE CASCADE,
  INDEX idx_main_id (main_id),
  INDEX idx_slug (slug)
) ENGINE=InnoDB;

-- ================================================================
-- cb_testimonials: Client testimonials with video
-- ================================================================
CREATE TABLE IF NOT EXISTS cb_testimonials (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  main_id          INT NOT NULL,
  name             VARCHAR(255) NOT NULL,
  position         VARCHAR(255),
  company          VARCHAR(255),
  quote            TEXT,
  avatar           VARCHAR(255),
  rating           TINYINT DEFAULT 5 COMMENT '1-5 stars',
  video_url        VARCHAR(500) COMMENT 'YouTube embed URL',
  video_thumbnail  VARCHAR(255),
  sort_order       INT DEFAULT 0,
  status           TINYINT DEFAULT 1,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (main_id) REFERENCES cb_main(id) ON DELETE CASCADE,
  INDEX idx_main_id (main_id)
) ENGINE=InnoDB;

-- ================================================================
-- cb_gallery: Gallery images with categories
-- ================================================================
CREATE TABLE IF NOT EXISTS cb_gallery (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  main_id    INT NOT NULL,
  src        VARCHAR(500) NOT NULL COMMENT 'Full URL or relative path',
  alt        VARCHAR(255),
  category   VARCHAR(100),
  sort_order INT DEFAULT 0,
  status     TINYINT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (main_id) REFERENCES cb_main(id) ON DELETE CASCADE,
  INDEX idx_main_id (main_id),
  INDEX idx_category (category)
) ENGINE=InnoDB;

-- ================================================================
-- cb_blogs: Blog posts
-- ================================================================
CREATE TABLE IF NOT EXISTS cb_blogs (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  main_id      INT NOT NULL,
  slug         VARCHAR(255) NOT NULL,
  title        VARCHAR(500) NOT NULL,
  excerpt      TEXT,
  content      LONGTEXT,
  image        VARCHAR(255),
  author       VARCHAR(255),
  author_avatar VARCHAR(255),
  author_bio   TEXT,
  category     VARCHAR(100),
  tags         JSON COMMENT 'Array of tag strings',
  read_time    VARCHAR(50),
  status       TINYINT DEFAULT 1 COMMENT '1=published, 0=draft',
  published_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (main_id) REFERENCES cb_main(id) ON DELETE CASCADE,
  INDEX idx_main_id (main_id),
  INDEX idx_slug (slug),
  INDEX idx_category (category),
  INDEX idx_published_at (published_at)
) ENGINE=InnoDB;

-- ================================================================
-- cb_contacts: Contact form submissions
-- ================================================================
CREATE TABLE IF NOT EXISTS cb_contacts (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  main_id     INT NOT NULL,
  name        VARCHAR(255) NOT NULL,
  email       VARCHAR(255) NOT NULL,
  phone       VARCHAR(20),
  subject     VARCHAR(255),
  message     TEXT,
  status      ENUM('new','read','replied','archived') DEFAULT 'new',
  replied_at  DATETIME,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (main_id) REFERENCES cb_main(id) ON DELETE CASCADE,
  INDEX idx_main_id (main_id),
  INDEX idx_status (status)
) ENGINE=InnoDB;
