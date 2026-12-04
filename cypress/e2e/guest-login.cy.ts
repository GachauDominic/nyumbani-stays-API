describe("Login as guest", () => {
  it("should login a guest with valid credentials", () => {
    cy.loginGuest();

    cy.url()
      .should("include", "http://localhost:5173/rooms")
      .as("guestDashboardURL");
  });

  it("should reject login for wrong host credentials", () => {
    cy.loginGuest("wrongcredentials@example.com", "wrongpass");

    cy.contains(/Guest not found/i);
  });
});
