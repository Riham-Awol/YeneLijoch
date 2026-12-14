<div align="center">

# Little Ethiopia

**Discover Ethiopia. Experience our cultures. Learn through stories. A culture and storytelling platform with a Flutter app, admin panel and API.**

![Flutter](https://img.shields.io/badge/Flutter-02569B?style=flat-square&logo=flutter&logoColor=white) ![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=white) ![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white) ![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white) ![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=flat-square&logo=prisma&logoColor=white) ![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white)

</div>

---
**Discover Ethiopia. Experience Our Cultures. Learn Through Stories.**

Little Ethiopia is an interactive storytelling and learning app about Ethiopian cultures, for children aged 3–10. It is available in English, Amharic (አማርኛ) and Afaan Oromoo.

| App | Folder | Stack | Hosting |
|---|---|---|---|
| Mobile app (Android first, iOS later) | [`mobile/`](mobile/) | Flutter, Dart, Riverpod, go_router, Dio | Google Play |
| Administration dashboard | [`admin/`](admin/) | React, Vite, JavaScript, Tailwind CSS, React Query | Vercel |
| REST API | [`backend/`](backend/) | Node.js, Express, Prisma, MySQL | Render |
| Database helpers | [`database/`](database/) | MySQL 8 | — |

- The mobile app and the admin dashboard talk to MySQL **only through the backend's REST API** (`/api/v1`).
- Media files will be kept in object storage (Cloudinary or compatible), not in MySQL.

## Quick start (Windows PowerShell)

Full instructions, including installing the tools and creating the database, are in **[docs/DEVELOPMENT_SETUP.md](docs/DEVELOPMENT_SETUP.md)**.

Start the backend (after creating the MySQL database and `backend\.env`):

```powershell
cd backend; npm install; npx prisma migrate deploy; npm run db:seed; npm run dev
```

Create the first staff account. There is no default password; you will be prompted for one:

```powershell
cd backend; npm run admin:create -- --email you@example.org --name "Your Name"
```

Start the admin dashboard, which runs at http://localhost:5173:

```powershell
cd admin; npm install; npm run dev
```

Start the mobile app, with an Android emulator running:

```powershell
cd mobile; flutter pub get; flutter run --dart-define-from-file=env/development.json
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Development setup (Windows)](docs/DEVELOPMENT_SETUP.md)
- [Design system](docs/DESIGN_SYSTEM.md)
- [API reference](docs/API.md)
- [Security and child privacy](docs/SECURITY.md)
- [Development roadmap and phase status](docs/DEVELOPMENT_ROADMAP.md)

## Tests

Backend (needs MySQL and `backend\.env.test`):

```powershell
cd backend; npm test
```

Admin:

```powershell
cd admin; npm test
```

Mobile:

```powershell
cd mobile; flutter test
```

CI runs all three on every push (`.github/workflows/ci.yml`). It also builds an Android debug APK.

## Earlier prototype

`prototype/web-storybook/` is the original static HTML picture-story prototype (YeneLijoch). It is kept for reference and is not part of the production apps.

---

## 👩‍💻 Author

**Riham Awol**: Full-Stack Developer

[![GitHub](https://img.shields.io/badge/GitHub-Riham--Awol-181717?style=flat-square&logo=github)](https://github.com/Riham-Awol) [![Portfolio](https://img.shields.io/badge/Portfolio-Visit-E11D48?style=flat-square&logo=googlechrome&logoColor=white)](https://portfolio-psi-five-pybfliaesh.vercel.app)
