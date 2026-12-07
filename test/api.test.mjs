import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import jwt from "jsonwebtoken";
import argon2 from "argon2";

const trustedOrigin = "http://localhost:3000";
const password = "integration-only-password";
const admin = {
  name: "Test Administrator",
  email: "admin@example.test",
  username: "initial-admin",
  phone_number: "+96170123456",
  password,
};

test("Library API on disposable PostgreSQL", { timeout: 120_000 }, async (t) => {
  const databasePassword = randomBytes(24).toString("hex");
  const docker = (...args) => execFileSync("docker", args, { encoding: "utf8" }).trim();
  const container = docker(
    "run", "--rm", "--detach", "--publish", "127.0.0.1::5432",
    "--env", "POSTGRES_USER=library_test",
    "--env", "POSTGRES_DB=library_test",
    "--env", "POSTGRES_PASSWORD=" + databasePassword,
    "postgres:17",
  );
  let db;
  let server;

  try {
    const port = /^127\.0\.0\.1:(\d+)$/.exec(docker("port", container, "5432/tcp"))?.[1];
    assert.ok(port, "Docker must assign a loopback port");
    Object.assign(process.env, {
      NODE_ENV: "test",
      DB_HOST: "127.0.0.1",
      DB_PORT: port,
      POSTGRES_USER: "library_test",
      POSTGRES_PASSWORD: databasePassword,
      POSTGRES_DB: "library_test",
      JWT_SECRET: randomBytes(32).toString("hex"),
      CSRF_TRUSTED_ORIGINS: trustedOrigin,
      BOOTSTRAP_ADMIN_NAME: admin.name,
      BOOTSTRAP_ADMIN_EMAIL: admin.email,
      BOOTSTRAP_ADMIN_USERNAME: admin.username,
      BOOTSTRAP_ADMIN_PHONE: admin.phone_number,
      BOOTSTRAP_ADMIN_PASSWORD: admin.password,
    });

    let ready = false;
    for (let attempt = 0; attempt < 60 && !ready; attempt++) {
      const check = spawnSync("docker", [
        "exec", container, "pg_isready", "-h", "127.0.0.1", "-U", "library_test", "-d", "library_test",
      ]);
      ready = check.status === 0;
      if (!ready) await delay(500);
    }
    assert.ok(ready, "Disposable PostgreSQL must start");

    db = (await import("../dist/config/database.js")).default;
    await db.migrate.latest({
      directory: resolve("dist/database/migrations"),
      loadExtensions: [".js"],
    });

    const app = (await import("../dist/app.js")).default;
    server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    const baseUrl = "http://127.0.0.1:" + server.address().port;

    async function request(method, path, expectedStatus, options = {}) {
      const { cookie, body, csrf = true, headers = {} } = options;
      const response = await fetch(baseUrl + path, {
        method,
        headers: {
          ...(cookie ? { Cookie: cookie } : {}),
          ...(body === undefined ? {} : { "Content-Type": "application/json" }),
          ...(csrf && method !== "GET" ? { "X-CSRF-Protection": "1" } : {}),
          ...headers,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const data = response.status === 204 ? undefined : await response.json();
      assert.equal(response.status, expectedStatus, method + " " + path + ": " + JSON.stringify(data));
      return { data, cookie: response.headers.get("set-cookie") };
    }

    async function signIn(email, loginPassword = password) {
      const { cookie, data } = await request("POST", "/api/auth/login", 200, {
        body: { email, password: loginPassword },
      });
      assert.match(cookie, /HttpOnly/i);
      assert.match(cookie, /SameSite=Lax/i);
      assert.match(cookie, /Path=\//i);
      assert.match(cookie, /Max-Age=900/i);
      assert.equal("password" in data.data, false);
      return { cookie: cookie.split(";")[0], staff: data.data };
    }

    const runBootstrap = () => spawnSync(process.execPath, ["dist/database/bootstrap-admin.js"], {
      encoding: "utf8",
    });
    let adminSession;
    let assistantSession;
    let librarianSession;

    await t.test("bootstrap, login, current staff, JWT checks and logout", async () => {
      await request("GET", "/api/authors", 401);
      await request("POST", "/api/auth/register", 401, { body: admin, csrf: false });
      await request("POST", "/api/auth/login", 403, { body: admin, csrf: false });
      const bootstrap = runBootstrap();
      assert.equal(bootstrap.status, 0, bootstrap.stderr);
      assert.equal(runBootstrap().status, 1);

      await request("POST", "/api/auth/login", 401, {
        body: { email: admin.email, password: "wrong-password" },
      });
      adminSession = await signIn(admin.email);
      const me = await request("GET", "/api/auth/me", 200, adminSession);
      assert.equal(me.data.data.role, "admin");
      assert.equal("password" in me.data.data, false);

      const claims = { staffId: adminSession.staff.id };
      const secret = process.env.JWT_SECRET;
      const tokens = [
        "invalid",
        jwt.sign(claims, secret, { expiresIn: -1 }),
        jwt.sign(claims, secret, { algorithm: "HS384", expiresIn: 60 }),
        jwt.sign(claims, secret),
        jwt.sign(claims, "another-secret", { expiresIn: 60 }),
      ];
      for (const token of tokens) {
        await request("GET", "/api/authors", 401, { cookie: "access_token=" + token });
      }

      await request("POST", "/api/auth/logout", 403, { ...adminSession, csrf: false });
      const logout = await request("POST", "/api/auth/logout", 200, adminSession);
      assert.match(logout.cookie, /^access_token=;/);
      assert.match(logout.cookie, /HttpOnly/i);
      assert.match(logout.cookie, /Path=\//i);
      await request("GET", "/api/auth/me", 401);
      await request("GET", "/api/auth/me", 200, adminSession);

      process.env.NODE_ENV = "production";
      try {
        const options = { body: { email: admin.email, password } };
        const login = await request("POST", "/api/auth/login", 200, options);
        assert.match(login.cookie, /; Secure/i);
        const productionLogout = await request("POST", "/api/auth/logout", 200, adminSession);
        assert.match(productionLogout.cookie, /; Secure/i);
      } finally {
        process.env.NODE_ENV = "test";
      }

      delete process.env.JWT_SECRET;
      try {
        await request("POST", "/api/auth/login", 500, { body: { email: admin.email, password } });
      } finally {
        process.env.JWT_SECRET = secret;
      }
    });

    await t.test("CSRF checks and admin-only registration and staff CRUD", async () => {
      const assistant = { ...admin, name: "New Assistant", email: "assistant@example.test", username: "assistant" };
      const options = { ...adminSession, body: assistant };
      await request("POST", "/api/auth/register", 403, { ...options, csrf: false });
      await request("POST", "/api/auth/register", 403, {
        ...options, headers: { Origin: "https://untrusted.example" },
      });
      await request("POST", "/api/auth/register", 403, {
        ...options, headers: { Referer: "https://untrusted.example/form" },
      });
      await request("POST", "/api/auth/register", 400, { ...options, body: { ...assistant, role: "admin" } });
      const registered = await request("POST", "/api/auth/register", 201, {
        ...options, headers: { Origin: trustedOrigin },
      });
      assert.equal(registered.data.data.role, "assistant");
      assert.equal("password" in registered.data.data, false);
      await request("POST", "/api/auth/register", 409, options);
      await request("POST", "/api/auth/register", 409, {
        ...options, body: { ...assistant, email: "different@example.test" },
      });

      assistantSession = await signIn(assistant.email);
      const path = "/api/staff/" + assistantSession.staff.id;
      await request("POST", "/api/auth/register", 403, { ...assistantSession, body: assistant });
      for (const [method, url] of [
        ["GET", "/api/staff"], ["GET", path], ["POST", "/api/staff"], ["PUT", path], ["DELETE", path],
      ]) {
        await request(method, url, 401);
        await request(method, url, 403, assistantSession);
      }

      const list = await request("GET", "/api/staff?page=2&limit=1", 200, adminSession);
      assert.equal(list.data.total, 2);
      assert.equal(list.data.data.length, 1);
      assert.equal("password" in list.data.data[0], false);
      await request("GET", "/api/staff/invalid", 400, adminSession);
      await request("GET", "/api/staff/99999", 404, adminSession);
      await request("PUT", path, 400, { ...adminSession, body: { password_hash: "invalid" } });
      await request("PUT", path, 400, { ...adminSession, body: { role: "owner" } });
      await request("PUT", path, 400, { ...adminSession, body: {} });
      const updated = await request("PUT", path, 200, {
        ...adminSession, body: { password: "new-integration-password" },
      });
      assert.equal("password" in updated.data, false);
      assert.equal("password" in (await request("GET", path, 200, adminSession)).data, false);
      const stored = await db("staff").where({ id: assistantSession.staff.id }).first("password");
      assert.match(stored.password, /^\$argon2id\$/);
      assert.equal(await argon2.verify(stored.password, "new-integration-password"), true);
      await request("POST", "/api/auth/login", 401, { body: { email: assistant.email, password } });
      await signIn(assistant.email, "new-integration-password");

      const librarian = { ...assistant, email: "librarian@example.test", username: "librarian", role: "librarian" };
      const created = await request("POST", "/api/staff", 201, { ...adminSession, body: librarian });
      assert.equal(created.data.role, "librarian");
      assert.equal("password" in created.data, false);
      librarianSession = await signIn(librarian.email);
      await request("GET", "/api/staff", 403, librarianSession);
      await request("POST", "/api/auth/register", 403, { ...librarianSession, body: assistant });
    });

    await t.test("all library CRUD, permissions, validation, and relationship conflicts", async () => {
      const records = [];
      async function checkLibrary(path, body, changes) {
        await request("GET", path, 200, assistantSession);
        await request("POST", path, 403, { ...assistantSession, body });
        await request("POST", path, 400, { ...librarianSession, body: { ...body, id: 1 } });
        const created = await request("POST", path, 201, {
          ...librarianSession, body, headers: { Referer: trustedOrigin + "/client" },
        });
        const itemPath = path + "/" + created.data.id;
        assert.deepEqual((await request("GET", itemPath, 200, assistantSession)).data, created.data);
        const page = (await request("GET", path + "?limit=1&page=1", 200, adminSession)).data;
        assert.deepEqual(page, { data: [created.data], total: 1, page: 1, totalPages: 1 });
        await request("GET", path + "?limit=101", 400, adminSession);
        await request("GET", path + "/0", 400, adminSession);
        await request("GET", path + "/99999", 404, adminSession);
        await request("PUT", itemPath, 403, { ...assistantSession, body });
        const edited = await request("PUT", itemPath, 200, { ...librarianSession, body: { ...body, ...changes } });
        assert.equal(edited.data.id, created.data.id);
        for (const [field, value] of Object.entries(changes)) assert.equal(edited.data[field], value);
        await request("DELETE", itemPath, 403, librarianSession);
        await request("DELETE", itemPath, 403, assistantSession);
        records.unshift(itemPath);
        return created.data.id;
      }

      const authorId = await checkLibrary("/api/authors", { name: "Author" }, { name: "Edited author" });
      const categoryId = await checkLibrary("/api/categories", { name: "Category" }, { name: "Edited category" });
      const reader = { name: "Reader", email: "reader@example.test", phone_number: "+96170123457" };
      await request("POST", "/api/readers", 400, { ...adminSession, body: { ...reader, phone_number: "invalid" } });
      const readerId = await checkLibrary("/api/readers", reader, { name: "Edited reader" });
      const book = { title: "Book", daily_rent: "2.50", author_id: authorId, category_id: categoryId };
      await request("POST", "/api/books", 404, { ...adminSession, body: { ...book, author_id: 99999 } });
      await request("POST", "/api/books", 400, { ...adminSession, body: { ...book, daily_rent: "1.001" } });
      const bookId = await checkLibrary("/api/books", book, { daily_rent: "3.25" });
      const rental = {
        book_id: bookId, reader_id: readerId, staff_id: librarianSession.staff.id,
        rental_date: "2026-12-01", return_date: "2026-12-07",
      };
      await request("POST", "/api/rental-records", 400, {
        ...adminSession, body: { ...rental, return_date: "2026-11-01" },
      });
      await checkLibrary("/api/rental-records", rental, { return_date: "2026-12-08" });
      for (const path of records.slice(1)) await request("DELETE", path, 409, adminSession);
      const librarianPath = "/api/staff/" + librarianSession.staff.id;
      await request("DELETE", librarianPath, 409, adminSession);
      for (const path of records) {
        await request("DELETE", path, 204, adminSession);
        await request("GET", path, 404, adminSession);
      }
      await request("DELETE", librarianPath, 204, adminSession);
      await request("GET", "/api/auth/me", 401, librarianSession);
    });

    await t.test("Postman collection requests match the running API", async () => {
      const filename = "postman/Library Management API.postman_collection.json";
      const collection = JSON.parse(await readFile(filename, "utf8"));
      const values = {
        baseUrl,
        loginEmail: admin.email,
        loginPassword: password,
        newStaffPassword: password,
      };
      let cookie;

      const resolveVariables = (text) => text.replace(/\{\{(\w+)\}\}/g, (_, key) => {
        assert.ok(values[key], "Missing Postman variable " + key);
        return String(values[key]);
      });

      async function runItem(item, status) {
        const { method, url, header, body } = item.request;
        const path = resolveVariables(url.raw).slice(baseUrl.length);
        const headers = Object.fromEntries(header.map(({ key, value }) => [key, value]));
        return request(method, path, status, {
          cookie,
          csrf: false,
          headers,
          body: body ? JSON.parse(resolveVariables(body.raw)) : undefined,
        });
      }

      const [auth, ...folders] = collection.item;
      const [login, register, me, logout] = auth.item;
      cookie = (await runItem(login, 200)).cookie.split(";")[0];
      await runItem(register, 201);
      await runItem(me, 200);

      const idKeys = {
        Authors: "authorId",
        Categories: "categoryId",
        Readers: "readerId",
        Staff: "staffId",
        Books: "bookId",
        "Rental Records": "rentalRecordId",
      };
      const deletions = [];
      for (const [folderName, idKey] of Object.entries(idKeys)) {
        const folder = folders.find(({ name }) => name === folderName);
        const [list, get, create, update, remove] = folder.item;
        await runItem(list, 200);
        values[idKey] = (await runItem(create, 201)).data.id;
        await runItem(get, 200);
        await runItem(update, 200);
        deletions.unshift(remove);
      }
      for (const remove of deletions) {
        await runItem(remove, 204);
      }
      await runItem(logout, 200);
    });

    await t.test("last administrator survives concurrent demotions", async () => {
      const firstPath = "/api/staff/" + adminSession.staff.id;
      await request("DELETE", firstPath, 409, adminSession);
      await request("PUT", firstPath, 409, { ...adminSession, body: { role: "assistant" } });
      await request("PUT", "/api/staff/" + assistantSession.staff.id, 200, {
        ...adminSession, body: { role: "admin" },
      });
      const first = fetch(baseUrl + firstPath, {
        method: "PUT",
        headers: {
          Cookie: adminSession.cookie, "Content-Type": "application/json", "X-CSRF-Protection": "1",
        },
        body: JSON.stringify({ role: "assistant" }),
      });
      const second = fetch(baseUrl + "/api/staff/" + assistantSession.staff.id, {
        method: "PUT",
        headers: {
          Cookie: assistantSession.cookie, "Content-Type": "application/json", "X-CSRF-Protection": "1",
        },
        body: JSON.stringify({ role: "assistant" }),
      });
      const results = await Promise.all([first, second]);
      assert.deepEqual(results.map((result) => result.status).sort(), [200, 409]);
      await Promise.all(results.map((result) => result.text()));
      assert.equal((await db("staff").where({ role: "admin" })).length, 1);
      const demotedSession = results[0].status === 200 ? adminSession : assistantSession;
      await request("GET", "/api/staff", 403, demotedSession);
    });
  } finally {
    try {
      if (server) await new Promise((resolveClose) => server.close(resolveClose));
      await db?.destroy();
    } finally {
      docker("stop", "--time", "3", container);
    }
  }
});
