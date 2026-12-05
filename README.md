# Sit Timer

Sit Timer is an exam-gray desk with a round clock. A row stores planned minutes, minutes sat, worry before (0–10), and worry after (0–10).

A `SIT_CHANGE` job files one sentence: `Sat <sat> of <planned>. Worry change <after minus before>.` A negative change keeps the minus sign. The worked seed is planned 30, sat 25, before 8, after 5, which files **Sat 25 of 30. Worry change -3.**

The `sitEnabled` setting controls the job. When the flag is off, `SIT_CHANGE` records a skip and does not write or erase the filed sentence.

An optional note can describe an ordinary sit. If a note contains kill myself, suicide, want to die, or end my life, it is not stored. The screen shows only: You matter. Contact local emergency services. US 988.

The CSV download has four columns only: planned, sat, before, after.

Website: https://imrandev.bd

## Features

- **Round clock.** A drawn clock face shows planned minutes on the outer ring and minutes sat on the hand.
- **Four-number row.** Planned minutes, minutes sat, worry before, and worry after live on one card.
- **SIT_CHANGE.** A database job files the sentence. Run it from the office button or npm run jobs.
- **sitEnabled.** The flag lets the job write the sentence or record a skip without erasing an older line.
- **Ordinary notes.** A short note can sit beside the numbers. A note that needs emergency care is not stored.
- **CSV.** Download planned, sat, before, and after. Notes and filed sentences stay on the desk.
- **Roles.** Admin, staff, and member. Staff cannot edit roles or delete accounts.
- **Light and dark.** The exam-gray desk has a daytime laminate and a night hall. The choice stays in this browser.

## Stack

Next.js 15 App Router, TypeScript, Tailwind CSS, ESLint, Prisma with SQLite at `prisma/dev.db`, bcryptjs, and jose (HS256, httpOnly cookie). Middleware guards the desk and the office. Roles are ADMIN, STAFF, and USER. There is no Redis, email delivery, checkout, file upload, or live model.

## Setup

```bash
cd apps/sit-timer-agent
npm install
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

Copy `.env.example` to `.env` if you do not already have one. `JWT_SECRET` must be at least 32 characters.

Process the queue without the desk button:

```bash
npm run jobs
```

The same run is the **Process due jobs** button on the office jobs page.

## Sign in

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@sittimer.test | Admin12345! |
| Staff | staff@sittimer.test | Staff12345! |
| Member | user@sittimer.test | User12345! |

June Pell’s desk is seeded with planned 30, sat 25, worry before 8, and worry after 5. The filed line is “Sat 25 of 30. Worry change -3.” Two other ordinary sits show a change of 2 and a change of 0. Staff can edit sits, run jobs, and manage the journal. Staff cannot edit role permissions or delete accounts. Those actions check the admin role on the server.

## Sit rule

Worry change is worry after minus worry before. Future dates are refused. Changing any of the four numbers clears the filed sentence until `SIT_CHANGE` runs again. The sentence does not include the note. The CSV does not include the note or the sentence.

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
