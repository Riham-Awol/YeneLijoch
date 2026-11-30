-- Runs once when the Docker MySQL volume is first created.
-- Creates the separate test database and lets the app user create Prisma's
-- temporary "shadow" database during `prisma migrate dev`.
CREATE DATABASE IF NOT EXISTS little_ethiopia_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
GRANT ALL PRIVILEGES ON little_ethiopia_test.* TO 'little_ethiopia'@'%';
GRANT CREATE, ALTER, DROP, REFERENCES ON *.* TO 'little_ethiopia'@'%';
FLUSH PRIVILEGES;
