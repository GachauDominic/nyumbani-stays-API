# accomodation

Development setup:

1. Copy `.env` and set your Postgres URL:

```bash
cp .env .env.local
# edit .env.local
```

2. Start dev server:

```bash
pnpm install
pnpm dev
```

The API listens on `http://localhost:3000`. The frontend lives in the neighboring
`../nyumbani-stays-frontend` project and reads `VITE_API_BASE_URL` (defaults to
`http://localhost:3000`).

## Cypress end-to-end tests

Cypress 16.5 runs the frontend against the real API. Use a disposable database
configured by `DATABASE_URL`; apply migrations and seed it once. The seed data
includes the guest contact `0795063598` used by the booking journey. The test
creates and removes its own host, room, booking, and payment. The seed script is
not idempotent, so do not run it against a database that already contains its
seed data.

1. In this project, apply migrations and seed the disposable database:

   ```bash
   pnpm db:migrate
   pnpm db:seed
   ```

2. In one terminal, start the API:

   ```bash
   pnpm dev
   ```

3. In a second terminal, start the frontend with its API pointed at the local
   backend (PowerShell):

   ```powershell
   $env:VITE_API_BASE_URL = "http://localhost:3000"
   pnpm dev --host localhost --port 4173 --strictPort
   ```

4. In this project, run Cypress:

   ```bash
   pnpm test:e2e
   ```

For interactive Cypress, use `pnpm cy`. Override the backend URL with
`CYPRESS_API_URL` or the seeded guest contact with `CYPRESS_E2E_GUEST_CONTACT`
when the test environment differs from the defaults.
