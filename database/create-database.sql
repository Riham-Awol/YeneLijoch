-- For a MySQL installed directly on Windows (MySQL Installer / MySQL Workbench).
-- Run as root:  mysql -u root -p < database\create-database.sql
-- Replace CHANGE_ME_STRONG_PASSWORD first, and use the same value in backend\.env.
CREATE DATABASE IF NOT EXISTS little_ethiopia CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS little_ethiopia_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'little_ethiopia'@'localhost' IDENTIFIED BY 'CHANGE_ME_STRONG_PASSWORD';
GRANT ALL PRIVILEGES ON little_ethiopia.* TO 'little_ethiopia'@'localhost';
GRANT ALL PRIVILEGES ON little_ethiopia_test.* TO 'little_ethiopia'@'localhost';
-- Needed so `prisma migrate dev` can create and drop its temporary shadow database:
GRANT CREATE, ALTER, DROP, REFERENCES ON *.* TO 'little_ethiopia'@'localhost';
FLUSH PRIVILEGES;
