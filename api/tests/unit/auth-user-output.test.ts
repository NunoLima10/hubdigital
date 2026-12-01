import { auth } from "@/lib/auth";
import { parseUserOutput } from "better-auth/db";
import { expect, it } from "vitest";

it("keeps moderation details out of the authenticated user response", () => {
  const user = parseUserOutput(auth.options, {
    id: "account",
    name: "Maker",
    email: "maker@example.test",
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    shadowBannedAt: new Date(),
    shadowBannedBy: "moderator",
    shadowBanReason: "internal note",
  });
  expect(user.id).toBe("account");
  for (const key of ["shadowBannedAt", "shadowBannedBy", "shadowBanReason"]) {
    expect(user).not.toHaveProperty(key);
  }
});
