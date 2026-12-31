import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import pg from "pg";

// Run only against a disposable PostgreSQL database. All changes roll back.
test("a reservation excludes other bookings until released", {
  skip: process.env.TEST_DATABASE_URL ? false : "Set TEST_DATABASE_URL to a test database"
}, async () => {
  const client = new pg.Client({ connectionString: process.env.TEST_DATABASE_URL });
  await client.connect();
  try {
    await client.query("BEGIN");
    await client.query("CREATE SCHEMA lucent_booking_test");
    await client.query("SET LOCAL search_path = lucent_booking_test");
    const schema = await readFile(new URL("../db/schema.sql", import.meta.url), "utf8");
    await client.query(schema);
    await client.query(schema);

    const reserve = id => client.query(
      `INSERT INTO service_requests
        (id, preferred_date, preferred_window, guest_name, guest_email, guest_vehicle, contact_phone)
       VALUES ($1, CURRENT_DATE + 1, 'morning', 'Test', 'test@example.com', 'Test vehicle', '4805550100')`,
      [id]
    );
    async function expectConflict(operation) {
      await client.query("SAVEPOINT attempted_booking");
      await assert.rejects(operation, { code: "23505", constraint: "service_window_reserved" });
      await client.query("ROLLBACK TO attempted_booking");
    }

    await reserve("first");
    await expectConflict(() => reserve("second"));
    await client.query("UPDATE service_requests SET status = 'confirmed' WHERE id = 'first'");
    await expectConflict(() => reserve("second"));
    await client.query("UPDATE service_requests SET status = 'cancelled' WHERE id = 'first'");
    await reserve("second");
    await expectConflict(() => client.query("UPDATE service_requests SET status = 'requested' WHERE id = 'first'"));
    await client.query("UPDATE service_requests SET preferred_window = 'midday' WHERE id = 'second'");
    await reserve("third");
    await expectConflict(() => client.query("UPDATE service_requests SET preferred_window = 'midday' WHERE id = 'third'"));
  } finally {
    await client.query("ROLLBACK");
    await client.end();
  }
});
