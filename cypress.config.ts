import { defineConfig } from "cypress";

export default defineConfig({
  e2e: {
    specPattern: "cypress/e2e/**/*.cy.ts",
    supportFile: "cypress/support/e2e.ts",
    baseUrl: "http://localhost:4173",
    expose: {
      apiUrl: process.env.CYPRESS_API_URL ?? "http://localhost:3000",
      e2eGuestContact: process.env.CYPRESS_E2E_GUEST_CONTACT ?? "0795063598",
    },
  },
});
