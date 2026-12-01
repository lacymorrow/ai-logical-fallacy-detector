import { getRemoveConsole } from "@/config/remove-console";

// LAC-8211: production stripped console.error, so a 500 left no trace of its cause.
describe("getRemoveConsole", () => {
  it("keeps console.error in a default production build", () => {
    expect(getRemoveConsole({ NODE_ENV: "production" })).toEqual({ exclude: ["error"] });
  });

  it("keeps console.error when DISABLE_LOGGING=true", () => {
    expect(getRemoveConsole({ DISABLE_LOGGING: "true" })).toEqual({ exclude: ["error"] });
  });

  it("strips everything only when DISABLE_ERROR_LOGGING=true", () => {
    expect(getRemoveConsole({ NODE_ENV: "production", DISABLE_ERROR_LOGGING: "true" })).toBe(true);
  });

  it("strips nothing in development", () => {
    expect(getRemoveConsole({ NODE_ENV: "development" })).toBe(false);
  });

  it("strips nothing in production when DISABLE_LOGGING=false", () => {
    expect(getRemoveConsole({ NODE_ENV: "production", DISABLE_LOGGING: "false" })).toBe(false);
  });
});
