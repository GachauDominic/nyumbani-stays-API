/// <reference types="cypress" />
// ***********************************************
// This example commands.ts shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })
//
// declare global {
//   namespace Cypress {
//     interface Chainable {
//       login(email: string, password: string): Chainable<void>
//       drag(subject: string, options?: Partial<TypeOptions>): Chainable<Element>
//       dismiss(subject: string, options?: Partial<TypeOptions>): Chainable<Element>
//       visit(originalFn: CommandOriginalFn, url: string, options: Partial<VisitOptions>): Chainable<Element>
//     }
//   }
// }

/// <reference types='cypress' />

/* eslint-disable @typescript-eslint/no-namespace */
export {};
declare global {
  namespace Cypress {
    interface Chainable {
      getDataTest(value: string): Chainable<JQuery<HTMLElement>>;
      loginAsHost(email?: string, password?: string): Chainable<void>;
      loginAsGuest(guestContact?: string, password?: string): Chainable<void>;
    }
  }
}

Cypress.Commands.add("getDataTest", (selector) =>
  cy.get(`[data-test="${selector}"]`),
);

// login as host
Cypress.Commands.add(
  "loginAsHost",
  (
    email = Cypress.expose("e2eHostEmail") as string,
    password = Cypress.expose("e2eHostPassword") as string,
  ) => {
    cy.visit("/login");

    cy.getDataTest("login-card").should("be.visible");

    cy.getDataTest("login-host-tab")
      .should("be.visible")
      .should("have.attr", "type", "button")
      .should("contain.text", "I'm a host")
      .click()
      .wait(2000);

    cy.getDataTest("login-host-form").should("be.visible");

    cy.getDataTest("login-host-email")
      .should("be.visible")
      .should("have.attr", "type", "email")
      .type(email);

    cy.getDataTest("login-host-password")
      .should("be.visible")
      .should("have.attr", "type", "password")
      .type(password);

    cy.getDataTest("login-host-submit")
      .should("be.visible")
      .should("have.attr", "type", "submit")
      .click()
      .wait(2000);
  },
);

// login as guest
Cypress.Commands.add(
  "loginAsGuest",
  (
    guestContact = Cypress.expose("e2eHostEmail") as string,
    guestPassword = Cypress.expose("e2eHostPassword") as string,
  ) => {
    cy.visit("/login");

    cy.getDataTest("login-card").should("be.visible");

    cy.getDataTest("login-guest-tab")
      .should("be.visible")
      .should("have.attr", "type", "button")
      .should("contain.text", "I'm a guest")
      .click()
      .wait(2000);

    cy.getDataTest("login-guest-form").should("be.visible");

    cy.getDataTest("login-guest-contact")
      .should("be.visible")
      .should("have.attr", "type", "text")
      .type(guestContact);

    cy.getDataTest("login-guest-password")
      .should("be.visible")
      .should("have.attr", "type", "password")
      .type(guestPassword);

    cy.getDataTest("login-guest-submit")
      .should("be.visible")
      .should("have.attr", "type", "submit")
      .click()
      .wait(2000);
  },
);
