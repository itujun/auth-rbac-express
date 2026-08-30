project-root/
├── src/
│   ├── config/
│   │   ├── env.ts                    # load & validasi env vars (pakai zod)
│   │   └── constants.ts              # konstanta global (token expiry, dsb)
│   │
│   ├── shared/                       # dipakai lintas modul, tidak spesifik 1 domain
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   │   └── base.entity.ts
│   │   │   └── errors/
│   │   │       ├── app-error.ts          # base custom error class
│   │   │       ├── not-found.error.ts
│   │   │       ├── unauthorized.error.ts
│   │   │       ├── forbidden.error.ts
│   │   │       └── validation.error.ts
│   │   ├── application/
│   │   │   └── dtos/
│   │   │       └── pagination.dto.ts
│   │   ├── infrastructure/
│   │   │   ├── database/
│   │   │   │   ├── drizzle.client.ts      # koneksi & instance drizzle
│   │   │   │   └── schema/
│   │   │   │       ├── users.schema.ts
│   │   │   │       ├── profiles.schema.ts
│   │   │   │       ├── roles.schema.ts
│   │   │   │       ├── permissions.schema.ts
│   │   │   │       ├── permission-groups.schema.ts
│   │   │   │       ├── user-roles.schema.ts
│   │   │   │       ├── role-permissions.schema.ts
│   │   │   │       ├── refresh-tokens.schema.ts
│   │   │   │       ├── audit-logs.schema.ts
│   │   │   │       └── index.ts            # gabungkan semua schema
│   │   │   ├── storage/
│   │   │   │   └── local-storage.service.ts  # atau nanti bisa ganti S3
│   │   │   └── logger/
│   │   │       └── logger.ts               # winston/pino
│   │   └── presentation/
│   │       ├── middlewares/
│   │       │   ├── error-handler.middleware.ts
│   │       │   ├── not-found.middleware.ts
│   │       │   ├── validate.middleware.ts     # jalankan DTO validation (zod)
│   │       │   ├── authenticate.middleware.ts # cek JWT access token
│   │       │   ├── authorize.middleware.ts    # cek permission/role
│   │       │   └── rate-limiter.middleware.ts
│   │       ├── utils/
│   │       │   ├── api-response.ts        # standard response wrapper
│   │       │   ├── async-handler.ts       # wrap async controller, tangkap error
│   │       │   └── pagination.util.ts
│   │       └── validators/
│   │           └── common.validator.ts
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── domain/
│   │   │   │   ├── entities/
│   │   │   │   │   └── refresh-token.entity.ts
│   │   │   │   └── repositories/           # interface saja (kontrak)
│   │   │   │       ├── user.repository.interface.ts
│   │   │   │       └── refresh-token.repository.interface.ts
│   │   │   ├── application/
│   │   │   │   ├── dtos/
│   │   │   │   │   ├── register.dto.ts
│   │   │   │   │   ├── login.dto.ts
│   │   │   │   │   └── auth-response.dto.ts
│   │   │   │   └── use-cases/
│   │   │   │       ├── register.use-case.ts
│   │   │   │       ├── login.use-case.ts
│   │   │   │       ├── refresh-token.use-case.ts   # rotasi & reuse detection
│   │   │   │       ├── logout.use-case.ts          # revoke token
│   │   │   │       └── logout-all-devices.use-case.ts
│   │   │   ├── infrastructure/
│   │   │   │   ├── repositories/
│   │   │   │   │   ├── user.repository.ts          # implementasi Drizzle
│   │   │   │   │   └── refresh-token.repository.ts
│   │   │   │   └── services/
│   │   │   │       ├── password-hasher.service.ts  # bcrypt/argon2
│   │   │   │       └── token.service.ts            # sign/verify JWT
│   │   │   └── presentation/
│   │   │       ├── auth.controller.ts
│   │   │       ├── auth.routes.ts
│   │   │       └── auth.validator.ts        # zod schema utk validate.middleware
│   │   │
│   │   ├── profile/
│   │   │   ├── domain/
│   │   │   │   ├── entities/profile.entity.ts
│   │   │   │   └── repositories/profile.repository.interface.ts
│   │   │   ├── application/
│   │   │   │   ├── dtos/
│   │   │   │   │   ├── update-profile.dto.ts
│   │   │   │   │   └── profile-response.dto.ts
│   │   │   │   └── use-cases/
│   │   │   │       ├── get-profile.use-case.ts
│   │   │   │       ├── update-profile.use-case.ts
│   │   │   │       └── upload-avatar.use-case.ts   # panggil image-processor
│   │   │   ├── infrastructure/
│   │   │   │   ├── repositories/profile.repository.ts
│   │   │   │   └── services/
│   │   │   │       └── image-processor.service.ts  # sharp: compress & resize
│   │   │   └── presentation/
│   │   │       ├── profile.controller.ts
│   │   │       ├── profile.routes.ts
│   │   │       └── profile.validator.ts
│   │   │
│   │   ├── role/
│   │   │   ├── domain/
│   │   │   │   ├── entities/role.entity.ts
│   │   │   │   └── repositories/role.repository.interface.ts
│   │   │   ├── application/
│   │   │   │   ├── dtos/
│   │   │   │   │   ├── create-role.dto.ts
│   │   │   │   │   ├── update-role.dto.ts
│   │   │   │   │   └── assign-permission.dto.ts
│   │   │   │   └── use-cases/
│   │   │   │       ├── create-role.use-case.ts
│   │   │   │       ├── update-role.use-case.ts
│   │   │   │       ├── delete-role.use-case.ts
│   │   │   │       ├── list-roles.use-case.ts
│   │   │   │       ├── assign-permission-to-role.use-case.ts
│   │   │   │       └── assign-role-to-user.use-case.ts
│   │   │   ├── infrastructure/
│   │   │   │   └── repositories/role.repository.ts
│   │   │   └── presentation/
│   │   │       ├── role.controller.ts
│   │   │       ├── role.routes.ts
│   │   │       └── role.validator.ts
│   │   │
│   │   └── permission/
│   │       ├── domain/
│   │       │   ├── entities/permission.entity.ts
│   │       │   └── repositories/permission.repository.interface.ts
│   │       ├── application/
│   │       │   ├── dtos/
│   │       │   │   ├── create-permission.dto.ts
│   │       │   │   └── update-permission.dto.ts
│   │       │   └── use-cases/
│   │       │       ├── create-permission.use-case.ts
│   │       │       ├── update-permission.use-case.ts
│   │       │       ├── delete-permission.use-case.ts
│   │       │       └── list-permissions.use-case.ts
│   │       ├── infrastructure/
│   │       │   └── repositories/permission.repository.ts
│   │       └── presentation/
│   │           ├── permission.controller.ts
│   │           ├── permission.routes.ts
│   │           └── permission.validator.ts
│   │
│   ├── container/                        # manual Dependency Injection
│   │   ├── auth.container.ts             # wiring: repo → use-case → controller
│   │   ├── profile.container.ts
│   │   ├── role.container.ts
│   │   └── permission.container.ts
│   │
│   ├── routes/
│   │   └── index.ts                      # gabungkan semua module routes
│   │
│   ├── app.ts                            # setup express app, global middleware
│   └── server.ts                         # entry point, listen port
│
├── drizzle/
│   └── migrations/                       # hasil generate drizzle-kit
│
├── uploads/                              # storage lokal avatar (gitignore)
│   └── avatars/
│       └── default-avatar.png
│
├── frontend/                             # simple frontend buat testing
│   └── ... (kita bahas belakangan)
│
├── .env
├── .env.example
├── drizzle.config.ts
├── tsconfig.json
├── package.json
└── README.md