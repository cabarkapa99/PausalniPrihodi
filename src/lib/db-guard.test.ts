import { describe, expect, it } from "vitest";

import { assertSafeDatabaseUrl, databaseHost, isLocalDatabaseHost } from "./db-guard";

describe("database guard", () => {
  const local = "postgres://postgres@127.0.0.1:54329/pausalni_website_dev";
  const remote = "postgresql://user:pw@ep-cool-name-123.eu-central-1.aws.neon.tech/db?sslmode=require";

  it("reads the host", () => {
    expect(databaseHost(local)).toBe("127.0.0.1");
    expect(databaseHost(remote)).toBe("ep-cool-name-123.eu-central-1.aws.neon.tech");
    expect(databaseHost("postgres://u@localhost/db")).toBe("localhost");
    expect(databaseHost("postgres:///db?host=/tmp")).toBe("/tmp");
    expect(databaseHost("not a url")).toBeNull();
  });

  it("treats loopback and socket directories as local", () => {
    expect(isLocalDatabaseHost("localhost")).toBe(true);
    expect(isLocalDatabaseHost("127.0.0.1")).toBe(true);
    expect(isLocalDatabaseHost("[::1]")).toBe(true);
    expect(isLocalDatabaseHost("/tmp")).toBe(true);
    expect(isLocalDatabaseHost("127.0.0.1.nip.io")).toBe(false);
    expect(isLocalDatabaseHost(null)).toBe(false);
  });

  it("allows a local database in development", () => {
    expect(() => assertSafeDatabaseUrl({ NODE_ENV: "development", DATABASE_URL: local })).not.toThrow();
    expect(() => assertSafeDatabaseUrl({ DATABASE_URL: local })).not.toThrow();
  });

  it("refuses a remote database outside production", () => {
    expect(() => assertSafeDatabaseUrl({ NODE_ENV: "development", DATABASE_URL: remote })).toThrow(
      /Refusing to start.*neon\.tech/,
    );
    expect(() => assertSafeDatabaseUrl({ NODE_ENV: "test", DATABASE_URL: remote })).toThrow();
    expect(() => assertSafeDatabaseUrl({ DATABASE_URL: remote })).toThrow();
  });

  it("refuses a missing database URL outside production", () => {
    expect(() => assertSafeDatabaseUrl({ NODE_ENV: "development" })).toThrow(/DATABASE_URL is not set/);
    expect(() => assertSafeDatabaseUrl({ NODE_ENV: "development", DATABASE_URL: "" })).toThrow();
  });

  it("lets production and an explicit opt-in through", () => {
    expect(() => assertSafeDatabaseUrl({ NODE_ENV: "production", DATABASE_URL: remote })).not.toThrow();
    expect(() =>
      assertSafeDatabaseUrl({ NODE_ENV: "development", DATABASE_URL: remote, ALLOW_REMOTE_DEV_DB: "1" }),
    ).not.toThrow();
    expect(() =>
      assertSafeDatabaseUrl({ NODE_ENV: "development", DATABASE_URL: remote, ALLOW_REMOTE_DEV_DB: "true" }),
    ).toThrow();
  });
});
