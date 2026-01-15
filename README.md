# ⚽ Football Online Manager (NestJS + Prisma)

## 📌 Overview

This project is a **Football Fantasy Manager backend system** built with **NestJS**, **Prisma**, and **PostgreSQL**. It allows users to register/login, automatically receive a football team, manage transfers via a transfer market, and buy players from other teams.

The solution is designed with focusing on:

- Domain-Driven Design (DDD)
- Transactional consistency
- Idempotency
- Asynchronous processing

---

## 🏗 Architecture Overview

### Style

- **Modular Monolith** (DDD-inspired)
- Clear separation of domains
- Event-driven background processing

### Core Technologies

- **Node.js / NestJS** – Backend framework
- **Prisma ORM** – Database access & migrations
- **PostgreSQL** – Relational database
- **RabbitMQ** – Background job processing
- **@golevelup/nestjs-rabbitmq** – Messaging integration
- **JWT + Passport** – Authentication

---

## 📦 Domain Modules

```
src/
├── auth/               # Login / Register (single flow)
├── teams/              # Team aggregate & creation
├── transfers/          # Listing & browsing players & Buying players
├── messaging/          # RabbitMQ publishers/consumers
├── prisma/             # Prisma service
└── main.ts
```

---

## 🔐 Authentication

### Design

- **Single endpoint** for login & registration
- If user exists → login
- If user does not exist → register + async team creation

### Endpoint

```
POST /auth/login
```

**Behavior**

- Hashes passwords using bcrypt
- Issues JWT tokens
- Publishes `newUserRegistration` event on registration

---

## Team Creation (Async)

### Business Rules

- Budget: **$5,000,000**
- Initial squad:
  - 3 Goalkeepers
  - 6 Defenders
  - 6 Midfielders
  - 5 Attackers

### Why Async?

- Multiple DB operations
- Randomized player selection
- Avoid blocking authentication

### Implementation

- Triggered via **RabbitMQ event**
- Executed inside a **transaction**
- **Idempotent** (safe for retries)

---

## Players & Seeding

### Design Decision

- Players are **system-owned entities**
- Created once via **Prisma seed**
- Teams reference players via `TeamPlayer`

### Seeding

```bash
npx prisma db seed
```

Seed ensures:

- Sufficient players per position
- Idempotency (safe to run multiple times)

---

## 🔄 Transfer

### Features

- List players for sale
- Remove players from market
- Browse & filter by:
  - Team name
  - Player name
  - Asking price
- Buying price = **95% of asking price**
- Team size must always be **between 15–25 players**
- Buyer must have sufficient budget
- Buyer cannot buy their own player

### Business Rules

- Player price set by seller
- Only team owners can list/unlist

---

## 🚀 Setup Instructions

### 1️⃣ Prerequisites

- Node.js (>= 18)
- PostgreSQL
- RabbitMQ

### 2️⃣ Install Dependencies

```bash
npm install
```

### 3️⃣ Environment Variables

```env
DATABASE_URL=postgresql://user:pass@localhost:5432/fantasy
JWT_SECRET=supersecret
RABBITMQ_URI=amqp://guest:guest@localhost:5672
```

### 4️⃣ Database Setup

```bash
npx prisma migrate deploy
npx prisma db seed
```

### 5️⃣ Run Application

```bash
npm run start:dev
```

---

## 👨‍💻 Author

**Adham Aly**
Senior Backend Engineer (Node.js / NestJS)

---
