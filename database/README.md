# database/

MySQL 8 is the system of record. **The schema lives in `backend/prisma/schema.prisma`**
and every change goes through a Prisma migration in `backend/prisma/migrations/`.
Never edit tables by hand.

| File | Purpose |
|---|---|
| `create-database.sql` | Creates the `little_ethiopia` and `little_ethiopia_test` databases and the app user on a MySQL you installed yourself. |
| `docker-compose.yml` | Optional: runs MySQL 8.4 in Docker instead. |
| `init/01-test-database.sql` | Run automatically by the Docker container on first start. |

Media files (illustrations, audio) are **not** stored in MySQL — only their object-storage URLs and metadata.

See `docs/DEVELOPMENT_SETUP.md` for step-by-step Windows instructions.
