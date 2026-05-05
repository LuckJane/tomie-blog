-- Tomie Blog Database Schema
-- MySQL 5.7+ / MariaDB 10.3+

SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

CREATE DATABASE IF NOT EXISTS tomie_blog DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE tomie_blog;

-- Role table
CREATE TABLE IF NOT EXISTS role (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(20) NOT NULL COMMENT '角色名称',
  description VARCHAR(100) COMMENT '角色描述',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- User table
CREATE TABLE IF NOT EXISTS user (
  id INT PRIMARY KEY AUTO_INCREMENT,
  account VARCHAR(100) NOT NULL UNIQUE COMMENT '账号(邮箱/手机号)',
  password VARCHAR(255) NOT NULL COMMENT '密码(加密)',
  nickname VARCHAR(50) DEFAULT '' COMMENT '昵称',
  avatar VARCHAR(500) DEFAULT '' COMMENT '头像URL',
  bio VARCHAR(500) DEFAULT '' COMMENT '个人简介',
  role_id INT DEFAULT 1 COMMENT '角色ID',
  status ENUM('active', 'disabled') DEFAULT 'active' COMMENT '账号状态',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES role(id)
) ENGINE=InnoDB;

-- Category table
CREATE TABLE IF NOT EXISTS category (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL COMMENT '分类名称',
  description VARCHAR(200) DEFAULT '' COMMENT '分类描述',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Tag table
CREATE TABLE IF NOT EXISTS tag (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL COMMENT '标签名称',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Blog table
CREATE TABLE IF NOT EXISTS blog (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL COMMENT '博客标题',
  content LONGTEXT NOT NULL COMMENT '博客内容(Markdown)',
  summary VARCHAR(500) DEFAULT '' COMMENT '摘要',
  cover VARCHAR(500) DEFAULT '' COMMENT '封面图URL',
  user_id INT NOT NULL COMMENT '作者ID',
  category_id INT COMMENT '分类ID',
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending' COMMENT '审核状态',
  likes INT DEFAULT 0 COMMENT '点赞数',
  comments INT DEFAULT 0 COMMENT '评论数',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES user(id),
  FOREIGN KEY (category_id) REFERENCES category(id)
) ENGINE=InnoDB;

-- Blog-Tag relation table
CREATE TABLE IF NOT EXISTS blog_tag (
  id INT PRIMARY KEY AUTO_INCREMENT,
  blog_id INT NOT NULL,
  tag_id INT NOT NULL,
  FOREIGN KEY (blog_id) REFERENCES blog(id) ON DELETE CASCADE,
  FOREIGN KEY (tag_id) REFERENCES tag(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Comment table
CREATE TABLE IF NOT EXISTS comment (
  id INT PRIMARY KEY AUTO_INCREMENT,
  blog_id INT NOT NULL,
  user_id INT NOT NULL,
  content TEXT NOT NULL COMMENT '评论内容',
  parent_id INT COMMENT '父评论ID(回复)',
  likes INT DEFAULT 0 COMMENT '点赞数',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (blog_id) REFERENCES blog(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES user(id)
) ENGINE=InnoDB;

-- Follow table
CREATE TABLE IF NOT EXISTS follow (
  id INT PRIMARY KEY AUTO_INCREMENT,
  follower_id INT NOT NULL COMMENT '关注者ID',
  followed_id INT NOT NULL COMMENT '被关注者ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (follower_id) REFERENCES user(id),
  FOREIGN KEY (followed_id) REFERENCES user(id)
) ENGINE=InnoDB;

-- Blog Like table
CREATE TABLE IF NOT EXISTS blog_like (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  blog_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES user(id),
  FOREIGN KEY (blog_id) REFERENCES blog(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Site Config table
CREATE TABLE IF NOT EXISTS site_config (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(100) DEFAULT 'Tomie Blog' COMMENT '网站标题',
  subtitle VARCHAR(200) DEFAULT '公共博客平台' COMMENT '副标题',
  description TEXT COMMENT '平台介绍',
  rules TEXT COMMENT '使用规则',
  contact VARCHAR(200) DEFAULT '' COMMENT '联系方式',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ====== Initial Data ======

-- Roles
INSERT INTO role (name, description) VALUES
  ('普通用户', '普通注册用户'),
  ('管理员', '平台管理员');

-- Default categories
INSERT INTO category (name, description) VALUES
  ('技术', '技术分享、编程教程、开发经验'),
  ('生活', '生活随笔、日常分享'),
  ('探讨', '思想交流、观点碰撞');

-- Default tags
INSERT INTO tag (name) VALUES
  ('Vue.js'), ('Node.js'), ('前端'), ('后端'), ('MySQL'),
  ('JavaScript'), ('Python'), ('AI');

-- Default site config
INSERT INTO site_config (title, subtitle, description, rules, contact) VALUES
  ('Tomie Blog', '公共博客平台',
   'Tomie Blog 是一个面向所有人的公共博客平台，旨在为技术爱好者、生活记录者和思想探讨者提供一个自由发表、交流互动的空间。',
   '1. 请文明发言，尊重每一位用户\n2. 禁止发布违法违规内容\n3. 禁止恶意攻击、骚扰他人\n4. 保护个人隐私，不泄露他人信息\n5. 违规内容将被删除，严重者将被封禁账号',
   '如有问题请通过平台评论功能联系管理员');

-- 示例数据（可选，取消注释即可使用）
-- INSERT INTO blog (title, content, summary, user_id, category_id, status, likes, comments) VALUES
--   ('欢迎来到 Tomie Blog', '## 欢迎\n\n这是一个公共博客平台，你可以在这里自由发表文章、分享技术、记录生活。\n\n### 功能特点\n\n- 支持 Markdown 编辑\n- 多用户互动\n- 管理员审核机制\n\n> 开始你的创作之旅吧！', '欢迎来到 Tomie Blog 公共博客平台', 1, 1, 'approved', 5, 2);
-- INSERT INTO blog_tag (blog_id, tag_id) VALUES (1, 3);
-- INSERT INTO comment (blog_id, user_id, content) VALUES (1, 1, '平台很不错，期待更多功能！');
