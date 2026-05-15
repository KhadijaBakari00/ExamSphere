-- Run in phpMyAdmin on database exam_platform if tables already exist.

USE exam_platform;

ALTER TABLE students ADD COLUMN profile_picture_path VARCHAR(255) NULL;
ALTER TABLE teachers ADD COLUMN profile_picture_path VARCHAR(255) NULL;
ALTER TABLE admins ADD COLUMN profile_picture_path VARCHAR(255) NULL;
