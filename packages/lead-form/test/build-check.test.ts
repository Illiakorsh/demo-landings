import { describe, expect, it } from "vitest";
import { REQUIRED_PRODUCTION_ENV, assertProductionEnv } from "../src/build-check";

const all = {
  TELEGRAM_BOT_TOKEN: "t",
  TELEGRAM_CHAT_ID: "c",
  UPSTASH_REDIS_REST_URL: "https://u",
  UPSTASH_REDIS_REST_TOKEN: "k",
};

describe("ENV-01 production build check", () => {
  it("lists the four required variables", () => {
    expect([...REQUIRED_PRODUCTION_ENV].sort()).toEqual(Object.keys(all).sort());
  });

  it("throws in production and names every missing variable", () => {
    expect(() => assertProductionEnv({ VERCEL_ENV: "production", TELEGRAM_CHAT_ID: "c" })).toThrowError(
      /TELEGRAM_BOT_TOKEN.*UPSTASH_REDIS_REST_URL.*UPSTASH_REDIS_REST_TOKEN/s,
    );
  });

  it("treats empty strings as missing", () => {
    expect(() => assertProductionEnv({ VERCEL_ENV: "production", ...all, TELEGRAM_CHAT_ID: " " })).toThrowError(
      /TELEGRAM_CHAT_ID/,
    );
  });

  it("passes in production when everything is set", () => {
    expect(() => assertProductionEnv({ VERCEL_ENV: "production", ...all })).not.toThrow();
  });

  it("does nothing outside production", () => {
    expect(() => assertProductionEnv({ VERCEL_ENV: "preview" })).not.toThrow();
    expect(() => assertProductionEnv({})).not.toThrow();
  });
});
