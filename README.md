<div align="center">

# Casaya

**Modern property management — simplified for landlords and tenants.**

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

[Features](#features) · [Architecture](#architecture) · [Quick Start](#quick-start) · [API Reference](#api-reference) · [Contributing](#contributing)

</div>

---

## About

Casaya is a full-stack property management system that connects landlords and tenants through a clean, modern platform. Landlords can list properties, manage profiles, and track rental requests. Tenants can browse available properties, submit rental applications, and manage their accounts — all backed by Supabase auth, storage, and a PostgreSQL database.

---

## Features

| Feature | Description |
|:--------|:------------|
| **Dual Auth System** | Separate signup/login flows for landlords and tenants with JWT-based authentication |
| **Property Listings** | Full CRUD for properties — create, update, delete, and browse available rentals |
| **Rent Requests** | Tenants submit rental applications; landlords review and manage them |
| **Profile Management** | Upload profile images via Supabase Storage, update personal info and bank details |
| **Row-Level Security** | Supabase RLS policies ensure users can only access their own data |
| **Prisma ORM** | Type-safe database access with auto-generated migrations |

---

## Architecture

```mermaid
graph TB
    subgraph Client ["Frontend"]
        A[Landlord Dashboard]
        B[Tenant Portal]
        C[Property Browser]
    end

    subgraph Server ["Backend — Node.js / Express"]
        D[Auth Middleware<br/>JWT Verification]
        E[Landlord Routes]
        F[Tenant Routes]
        G[Property Routes]
        H[Prisma ORM]
    end

    subgraph Supabase ["Supabase"]
        I[(PostgreSQL<br/>Database)]
        J[Auth Service]
        K[Storage<br/>profile-images]
    end

    A --> D
    B --> D
    C --> D
    D --> E & F & G
    E & F & G --> H
    H --> I
    D -->|Verify| J
    E & F -->|Upload/Delete| K

    style Client fill:#0a0a0a,stroke:#3ECF8E,stroke-width:2px,color:#fff
    style Server fill:#0a0a0a,stroke:#8B5CF6,stroke-width:2px,color:#fff
    style Supabase fill:#0a0a0a,stroke:#3ECF8E,stroke-width:2px,color:#fff
```

### Request Flow

```
┌──────────┐     ┌──────────────┐     ┌──────────┐     ┌──────────┐
│  Client   │────▶│  JWT Auth    │────▶│  Route   │────▶│  Prisma  │
│  Request  │     │  Middleware   │     │  Handler │     │  → DB    │
└──────────┘     └──────────────┘     └──────────┘     └──────────┘
                        │
                  ┌─────▼─────┐
                  │ Supabase  │
                  │ Auth Check│
                  └───────────┘
```

---

## Quick Start

### Prerequisites

- **Node.js** 16+ and npm/yarn
- **Supabase** account ([create one free](https://app.supabase.com))

### 1. Supabase Setup

1. Create a new project at [app.supabase.com](https://app.supabase.com)
2. Note your **Project URL**, **anon key**, and **service role key** from Settings → API
3. Create a storage bucket named `profile-images`
4. Apply the storage policies:

```sql
-- SELECT (public read)
(bucket_id = 'profile-images'::text)

-- INSERT / UPDATE / DELETE (owner only)
((bucket_id = 'profile-images'::text)
  AND (auth.uid() = (split_part(name, '/'::text, 1))::uuid))
```

### 2. Server Setup

```bash
cd server
npm install
cp .envtemplate .env
```

Edit `.env`:

```env
PORT=3000
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
DATABASE_URL=postgresql://postgres.[ref]:[password]@aws-0-us-east-1.pooler.supabase.com:6543/postgres
```

```bash
# Initialize database
npx prisma generate
npx prisma db push

# Start development server
npm run dev          # → http://localhost:4000
```

---

## Project Structure

```
casaya/
├── client/                    # Frontend application
│
└── server/
    ├── prisma/
    │   └── schema.prisma      # Database schema and migrations
    │
    ├── routes/
    │   ├── landlord.ts        # Landlord auth, profile, properties
    │   ├── tenant.ts          # Tenant auth, profile, rent requests
    │   └── property.ts        # Property CRUD operations
    │
    ├── services/              # Business logic layer
    ├── middleware/             # JWT auth, validation
    ├── models/                # Data models and types
    └── index.ts               # Server entry point
```

---

## API Reference

### Authentication

All protected routes require:

```
Authorization: Bearer <jwt_token>
x-supabase-id: <supabase_user_id>
```

### Landlord Routes

| Method | Endpoint | Description |
|:-------|:---------|:------------|
| `POST` | `/api/landlord/signup` | Register a new landlord |
| `POST` | `/api/landlord/login` | Landlord login |
| `GET` | `/api/landlord/profile` | Get landlord profile |
| `PUT` | `/api/landlord/profile` | Update landlord profile |
| `PUT` | `/api/landlord/bank-info` | Update bank information |
| `POST` | `/api/landlord/profile-image` | Upload profile image |
| `DELETE` | `/api/landlord/profile-image` | Delete profile image |

### Tenant Routes

| Method | Endpoint | Description |
|:-------|:---------|:------------|
| `POST` | `/api/tenant/signup` | Register a new tenant |
| `POST` | `/api/tenant/login` | Tenant login |
| `GET` | `/api/tenant/profile` | Get tenant profile |
| `PUT` | `/api/tenant/profile` | Update tenant profile |
| `PUT` | `/api/tenant/bank-info` | Update bank information |
| `POST` | `/api/tenant/profile-image` | Upload profile image |
| `DELETE` | `/api/tenant/profile-image` | Delete profile image |
| `GET` | `/api/tenant/properties` | Browse available properties |
| `POST` | `/api/tenant/rent-request/:propertyId` | Submit rent request |
| `GET` | `/api/tenant/rent-requests` | View my rent requests |
| `PUT` | `/api/tenant/rent-request/:requestId` | Update rent request |

### Property Routes

| Method | Endpoint | Description |
|:-------|:---------|:------------|
| `POST` | `/api/landlord/properties` | Create a new property listing |
| `GET` | `/api/landlord/properties/:propertyId` | Get property details |
| `PUT` | `/api/landlord/properties/:propertyId` | Update property |
| `DELETE` | `/api/landlord/properties/:propertyId` | Delete property |

### Error Codes

| Code | Meaning |
|:-----|:--------|
| `200` | Success |
| `201` | Created |
| `400` | Bad Request |
| `401` | Unauthorized |
| `404` | Not Found |
| `500` | Server Error |

---

## Tech Stack

| Layer | Technology |
|:------|:-----------|
| Runtime | Node.js |
| Framework | Express |
| Language | TypeScript |
| Database | PostgreSQL (managed by Supabase) |
| ORM | Prisma |
| Auth | JWT + Supabase Auth |
| File Storage | Supabase Storage |

---

## Contributing

1. Fork the repository
2. Create your feature branch → `git checkout -b feat/amazing-feature`
3. Commit your changes → `git commit -m "feat: add amazing feature"`
4. Push to the branch → `git push origin feat/amazing-feature`
5. Open a Pull Request

---

## License

See [LICENSE](LICENSE) for details.

---

<div align="center">

**[Back to Top](#casaya)**

</div>
