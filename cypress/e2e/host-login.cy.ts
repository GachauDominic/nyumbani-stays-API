const hostEmail = Cypress.expose("e2eHostEmail") as string;
const hostPassword = Cypress.expose("e2eHostPassword") as string;

describe("Login as host", () => {
  it("should login a host with valid credentials", () => {
    cy.loginAsHost();

    cy.url()
      .should("include", "http://localhost:5173/host")
      .as("adminDashboardURL");

    // cy.get("body").should("contain.text", /welcome back./i);
  });

  it("should reject login for wrong host credentials", () => {
    cy.loginAsHost("wrongcredentials@example.com", "wrongpass");

    cy.contains(/Host not found/i);
  });
});
