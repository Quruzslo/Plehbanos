import { describe, it, expect, vi, beforeEach } from "vitest";

const { send, values } = vi.hoisted(() => ({ send: vi.fn(), values: vi.fn() }));

vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

vi.mock("@/lib/db", () => ({
  db: { insert: () => ({ values }) },
}));

import { sendEmail } from "./email-actions";

const form = (overrides: Record<string, string> = {}) => {
  const fd = new FormData();
  const data = {
    name: "Kovács János",
    email: "janos@example.com",
    tel: "+36 30 123 4567",
    message: "Ereszcsatornát kellene cserélni.",
    ...overrides,
  };
  for (const [k, v] of Object.entries(data)) fd.append(k, v);
  return fd;
};

beforeEach(() => {
  vi.clearAllMocks();
  send.mockResolvedValue({ data: { id: "abc" }, error: null });
  values.mockResolvedValue(undefined);
});

describe("sendEmail", () => {
  it("hibás inputnál nem ment és nem küld", async () => {
    const result = await sendEmail(
      null,
      form({ name: "Jó", email: "nem-email" }),
    );

    expect(result.success).toBe(false);
    expect(result.errors?.name).toBeDefined();
    expect(result.errors?.email).toBeDefined();
    expect(values).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it("jó inputnál ment és küld", async () => {
    const result = await sendEmail(null, form());

    expect(result.success).toBe(true);
    expect(values).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Kovács János",
        phone: "+36 30 123 4567",
      }),
    );
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({
        replyTo: "janos@example.com",
        subject: "Új érdeklődő: Kovács János",
      }),
    );
  });

  it("Resend hibánál generalError-t ad", async () => {
    send.mockResolvedValue({ data: null, error: { message: "rate limit" } });

    const result = await sendEmail(null, form());

    expect(result).toEqual({ success: false, generalError: "rate limit" });
  });

  it("DB hibánál nem küld e-mailt", async () => {
    values.mockRejectedValue(new Error("db down"));

    const result = await sendEmail(null, form());

    expect(result.success).toBe(false);
    expect(result.generalError).toBeDefined();
    expect(send).not.toHaveBeenCalled();
  });

  it("escape-eli a HTML-t", async () => {
    await sendEmail(null, form({ name: "<script>alert(1)</script>" }));

    const { html } = send.mock.calls[0][0];
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });
});
