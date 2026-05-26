import { describe, expect, it } from "vitest";
import {
  databaseLabel,
  defaultCredentials,
  isDbCredentialsComplete,
} from "./connection";

describe("connection", () => {
  it("defaults ports per database kind", () => {
    expect(defaultCredentials("oracle").port).toBe("1521");
    expect(defaultCredentials("mysql").port).toBe("3306");
  });

  it("requires all fields", () => {
    const creds = defaultCredentials("mysql");
    expect(isDbCredentialsComplete(creds)).toBe(false);
    creds.host = "db.example.com";
    creds.database = "app";
    creds.username = "user";
    creds.password = "pass";
    expect(isDbCredentialsComplete(creds)).toBe(true);
  });

  it("labels database kinds", () => {
    expect(databaseLabel("oracle")).toBe("Oracle");
    expect(databaseLabel("mysql")).toBe("MySQL");
  });
});
