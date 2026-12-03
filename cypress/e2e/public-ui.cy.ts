describe("Nyumbani Stays public pages", () => {
  it("shows the landing page and account entry points", () => {
    cy.visit("/");
    cy.contains("h1", "Find a room, book your stay.").should("be.visible");
    cy.getDataTest("landing-register").should("have.attr", "href", "/register");
    cy.getDataTest("landing-login").should("have.attr", "href", "/login");
  });

  it("redirects unauthenticated visitors from rooms to login", () => {
    cy.visit("/rooms");
    cy.location("pathname").should("eq", "/login");
    cy.contains("h1", "Welcome back").should("be.visible");
  });

  it("switches between guest and host login forms", () => {
    cy.visit("/login");
    cy.getDataTest("login-guest-contact").should("be.visible");
    cy.getDataTest("login-host-tab").click();
    cy.getDataTest("login-host-email").should("be.visible");
    cy.getDataTest("login-host-password").should("be.visible");
    cy.getDataTest("login-guest-tab").click();
    cy.getDataTest("login-guest-contact").should("be.visible");
  });

  it("exposes guest and host registration fields", () => {
    cy.visit("/register");
    cy.getDataTest("register-guest-first-name").should("be.visible");
    cy.getDataTest("register-host-tab").click();
    cy.getDataTest("register-host-email").should("be.visible");
    cy.getDataTest("register-host-password").should("be.visible");
  });
});
