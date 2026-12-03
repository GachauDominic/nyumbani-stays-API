const apiUrl = Cypress.expose("apiUrl") as string;
const guestContact = Cypress.expose("e2eGuestContact") as string;

describe("Nyumbani Stays guest journey", () => {
  let guestToken: string | undefined;
  let bookingId: string | undefined;
  let hostToken: string | undefined;
  let hostId: string | undefined;
  let hostEmail: string | undefined;
  let hostPassword: string | undefined;
  let roomNumber: string | undefined;
  let paymentId: string | undefined;

  beforeEach(() => {
    guestToken = undefined;
    bookingId = undefined;
    hostToken = undefined;
    hostId = undefined;
    hostEmail = undefined;
    hostPassword = undefined;
    roomNumber = undefined;
    paymentId = undefined;
  });

  afterEach(() => {
    if (paymentId && hostToken) {
      cy.request({
        method: "DELETE",
        url: `${apiUrl}/auth/payments/delete/${paymentId}`,
        headers: { Authorization: `Bearer ${hostToken}` },
      }).its("status").should("eq", 200);
    }

    if (bookingId && guestToken) {
      cy.request({
        method: "DELETE",
        url: `${apiUrl}/auth/bookings/deletebyid/${bookingId}`,
        headers: { Authorization: `Bearer ${guestToken}` },
      }).its("status").should("eq", 204);
    }

    if (roomNumber && hostToken) {
      cy.request({
        method: "DELETE",
        url: `${apiUrl}/auth/rooms/roomdelete/${encodeURIComponent(roomNumber)}`,
        headers: { Authorization: `Bearer ${hostToken}` },
      }).its("status").should("eq", 200);
    }

    if (hostId && hostToken) {
      cy.request({
        method: "DELETE",
        url: `${apiUrl}/auth/hosts/delete/${hostId}`,
        headers: { Authorization: `Bearer ${hostToken}` },
      }).its("status").should("eq", 200);
    } else if (hostId && hostEmail && hostPassword) {
      cy.request({
        method: "POST",
        url: `${apiUrl}/auth/loginhost`,
        body: { hostEmail, hostPasswordHash: hostPassword },
      }).then(({ body }) => {
        const token = body.token as string;
        cy.request({
          method: "DELETE",
          url: `${apiUrl}/auth/hosts/delete/${hostId}`,
          headers: { Authorization: `Bearer ${token}` },
        }).its("status").should("eq", 200);
      });
    }
  });

  it("lets a host list a room and a guest book, pay, and view the stay", () => {
    const runId = Date.now().toString();
    hostEmail = `cypress-${runId}@example.com`;
    hostPassword = `e2e-${runId}`;
    roomNumber = `CY${runId.slice(-6)}`;

    cy.intercept("POST", "**/auth/register").as("registerHost");
    cy.intercept("POST", "**/auth/loginhost").as("hostLogin");
    cy.intercept("POST", "**/auth/guest/login").as("guestLogin");
    cy.intercept("POST", "**/auth/booking/create").as("createBooking");
    cy.intercept("POST", "**/payments/createpayment").as("createPayment");

    cy.visit("/register");
    cy.getDataTest("register-host-tab").click();
    cy.getDataTest("register-host-first-name").type("Cypress");
    cy.getDataTest("register-host-last-name").type("Host");
    cy.getDataTest("register-host-contact").type(`071${runId.slice(-7)}`);
    cy.getDataTest("register-host-email").type(hostEmail);
    cy.getDataTest("register-host-password").type(hostPassword);
    cy.getDataTest("register-host-submit").click();

    cy.wait("@registerHost").then(({ response }) => {
      expect(response?.statusCode).to.eq(201);
      hostId = response?.body.data[0].hostAdminId;
    });
    cy.location("pathname").should("eq", "/login");
    cy.getDataTest("login-host-tab").click();
    cy.getDataTest("login-host-email").type(hostEmail);
    cy.getDataTest("login-host-password").type(hostPassword);
    cy.getDataTest("login-host-submit").click();

    cy.wait("@hostLogin").then(({ response }) => {
      expect(response?.statusCode).to.eq(200);
      hostToken = response?.body.token;
    });
    cy.location("pathname").should("eq", "/host");

    cy.visit("/host/rooms");
    cy.getDataTest("host-rooms-add").click();
    cy.getDataTest("room-form-number").type(roomNumber);
    cy.getDataTest("room-form-description").type("Cypress test room");
    cy.getDataTest("room-form-address").type("Nyeri");
    cy.getDataTest("room-form-max-guests").clear().type("2");
    cy.getDataTest("room-form-price").type("1500.00");
    cy.getDataTest("room-form-submit").click();
    cy.contains(roomNumber).should("be.visible");

    cy.getDataTest("nav-logout").click();

    cy.visit("/login");
    cy.getDataTest("login-guest-contact").type(guestContact);
    cy.getDataTest("login-guest-password").type("e2e-test-password");
    cy.getDataTest("login-guest-submit").click();

    cy.wait("@guestLogin").then(({ response }) => {
      expect(response?.statusCode).to.eq(200);
      guestToken = response?.body.token;
    });
    cy.location("pathname").should("eq", "/rooms");

    cy.getDataTest("rooms-search").type(roomNumber);
    cy.getDataTest(`room-card-${roomNumber}`).click();
    cy.contains("h1", `Room ${roomNumber}`).should("be.visible");

    const checkIn = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const checkOut = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    cy.getDataTest("booking-checkin").clear().type(checkIn);
    cy.getDataTest("booking-checkout").type(checkOut);
    cy.getDataTest("booking-submit").should("be.enabled").click();

    cy.wait("@createBooking").then(({ response }) => {
      expect(response?.statusCode).to.eq(201);
      bookingId = response?.body.data[0].bookingId;
    });
    cy.location("pathname").should("match", /^\/bookings\/[^/]+\/pay$/);

    cy.getDataTest("payment-method-cash").check();
    cy.getDataTest("payment-submit").click();
    cy.wait("@createPayment").then(({ response }) => {
      expect(response?.statusCode).to.eq(201);
      paymentId = response?.body.data[0].paymentId;
    });
    cy.getDataTest("payment-confirmation").should("be.visible");
    cy.getDataTest("payment-view-booking").click();

    cy.location("pathname").should("eq", "/my-bookings");
    cy.getDataTest("my-booking-details")
      .should("contain.text", `Room ${roomNumber}`)
      .and("contain.text", "Check-in")
      .and("contain.text", "Check-out")
      .and("contain.text", "Guests");
  });
});
