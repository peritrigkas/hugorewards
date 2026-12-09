import { describe, expect, it, vi } from "vitest";

vi.mock("../../src/supabaseClient", () => ({ supabase: {} }));
vi.mock("../../src/lib/captcha", () => ({ getCaptchaToken: async () => "t" }));

import { isMissingAccountError } from "../../src/lib/customerAuth";

describe("isMissingAccountError", () => {
  it("is true when the server says the user does not exist", () => {
    expect(isMissingAccountError({ code: "user_not_found", status: 403 })).toBe(true);
    expect(isMissingAccountError({ status: 404 })).toBe(true);
  });
  it("is false for no error or a network failure", () => {
    expect(isMissingAccountError(null)).toBe(false);
    expect(isMissingAccountError({ name: "AuthRetryableFetchError", status: 0 })).toBe(false);
    expect(isMissingAccountError({ status: 500 })).toBe(false);
  });
});
