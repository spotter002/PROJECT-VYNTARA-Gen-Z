import { beforeEach, describe, expect, it, vi } from "vitest";

const authMock = vi.fn();

vi.mock("@/auth", () => ({
  auth: () => authMock(),
}));

import { requireRole } from "@/lib/guards";

describe("role guards", () => {
  beforeEach(() => authMock.mockReset());

  it("returns 401 without a session", async () => {
    authMock.mockResolvedValue(null);
    const result = await requireRole(["ADMIN", "STAFF"]);
    expect(result.session).toBeNull();
    expect(result.response?.status).toBe(401);
  });

  it("returns 403 for a customer trying admin routes", async () => {
    authMock.mockResolvedValue({
      user: { id: "u1", email: "c@example.com", role: "CUSTOMER" },
    });
    const result = await requireRole(["ADMIN", "STAFF"]);
    expect(result.session).toBeNull();
    expect(result.response?.status).toBe(403);
  });

  it("returns 403 for STAFF on ADMIN-only routes", async () => {
    authMock.mockResolvedValue({
      user: { id: "u2", email: "staff@vyntara.co.ke", role: "STAFF" },
    });
    const result = await requireRole(["ADMIN"]);
    expect(result.response?.status).toBe(403);
  });

  it("allows an admin", async () => {
    authMock.mockResolvedValue({
      user: { id: "u3", name: "Admin", email: "admin@vyntara.co.ke", role: "ADMIN" },
    });
    const result = await requireRole(["ADMIN", "STAFF"]);
    expect(result.response).toBeNull();
    expect(result.session?.userId).toBe("u3");
    expect(result.session?.role).toBe("ADMIN");
  });
});
