import { test } from "node:test";
import assert from "node:assert/strict";
import { estimatePrice, rentalDays } from "../lib/pricing";
import { buildBookingMessage } from "../lib/whatsapp";
import { formatAED, formatDate } from "../lib/format";

// Real prices since 23 Nov 2026: day + month only (no weekly prices on the site)
const attrage = { day: 69, week: null, month: 1385 };
const corolla = { day: 99, week: null, month: 1780 };
// The weekly tier is still supported by lib/pricing.ts if Aldy ever publishes weekly prices again
const withWeek = { day: 150, week: 900, month: 3250 };
const noMonth = { day: 500, week: null, month: null };

test("rentalDays counts whole days", () => {
  assert.equal(rentalDays("2026-11-20", "2026-11-27"), 7);
  assert.equal(rentalDays("2026-12-30", "2027-01-02"), 3);
  assert.equal(rentalDays("2026-11-20", "2026-11-20"), 0);
});

test("no weekly price: under 28 days = days × day price", () => {
  assert.deepEqual(estimatePrice(attrage, 2), { kind: "price", total: 138, basis: "daily" });
  assert.deepEqual(estimatePrice(corolla, 7), { kind: "price", total: 693, basis: "daily" });
  assert.equal((estimatePrice(attrage, 10) as { total: number }).total, 690);
  assert.equal((estimatePrice(attrage, 20) as { total: number }).total, 1380);
});

test("no weekly price: never more than one month", () => {
  assert.equal((estimatePrice(attrage, 25) as { total: number }).total, 1385); // 25 × 69 = 1,725 → capped
  assert.equal((estimatePrice(corolla, 20) as { total: number }).total, 1780); // 20 × 99 = 1,980 → capped
});

test("28–30 days = one month, longer pro-rates monthly", () => {
  assert.deepEqual(estimatePrice(attrage, 30), { kind: "price", total: 1385, basis: "monthly" });
  assert.equal((estimatePrice(attrage, 28) as { total: number }).total, 1385);
  assert.equal((estimatePrice(attrage, 60) as { total: number }).total, 2770);
});

test("with a weekly price: 7 days uses the week price and 14 days pro-rates it", () => {
  assert.deepEqual(estimatePrice(withWeek, 7), { kind: "price", total: 900, basis: "weekly" });
  assert.equal((estimatePrice(withWeek, 14) as { total: number }).total, 1800);
  assert.equal((estimatePrice(withWeek, 27) as { total: number }).total, 3250); // capped at the month
  assert.equal((estimatePrice({ day: 185, week: 1000, month: 3000 }, 6) as { total: number }).total, 1000); // max one week
});

test("missing month price → ask for price for long rentals", () => {
  assert.deepEqual(estimatePrice(noMonth, 3), { kind: "price", total: 1500, basis: "daily" });
  assert.deepEqual(estimatePrice(noMonth, 30), { kind: "ask" });
});

test("invalid length → null", () => {
  assert.equal(estimatePrice(attrage, 0), null);
});

test("formatting", () => {
  assert.equal(formatAED(3250), "AED 3,250");
  assert.equal(formatDate("2026-11-20"), "20 Nov 2026");
});

test("WhatsApp message matches HANDOVER §6 template", () => {
  const msg = buildBookingMessage({
    carName: "Toyota Corolla",
    year: 2023,
    carPath: "/cars/toyota-corolla/",
    from: "2026-11-20",
    to: "2026-11-27",
    days: 7,
    location: "Business Bay",
    estimate: estimatePrice(corolla, 7),
  });
  assert.equal(
    msg,
    [
      "Hello Aldy Rent A Car, I would like to book:",
      "Car: Toyota Corolla (2023)",
      "Pick-up: 20 Nov 2026",
      "Drop-off: 27 Nov 2026 (7 days)",
      "Pick-up location: Business Bay",
      "Estimated price: AED 693",
      "Name: ____",
      "Page: https://aldy.ae/cars/toyota-corolla/",
    ].join("\n"),
  );
});

test("WhatsApp message includes colour and handles ask-for-price", () => {
  const msg = buildBookingMessage({
    carName: "JAC J7",
    year: 2023,
    carPath: "/cars/jac-j7/",
    colour: "Red",
    from: "2026-11-20",
    to: "2026-11-21",
    days: 1,
    name: "Sara",
    estimate: { kind: "ask" },
  });
  assert.match(msg, /\nColour: Red\n/);
  assert.match(msg, /\(1 day\)/);
  assert.match(msg, /Estimated price: Please send me the price/);
  assert.match(msg, /Name: Sara/);
});
