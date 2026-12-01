import { makerProfileUpdateSchema, safeMakerLink } from "@hubdigital/shared";
import { expect, it } from "vitest";

it("accepts web links and restricts branded links to their service", () => {
  expect(makerProfileUpdateSchema.safeParse({
    websiteUrl: "http://example.cv", githubUrl: "https://github.com/maker",
    linkedinUrl: "https://www.linkedin.com/in/maker", discordUrl: "https://discord.gg/community",
    instagramUrl: "",
  }).success).toBe(true);
  expect(makerProfileUpdateSchema.safeParse({ githubUrl: "https://other.example/maker" }).success).toBe(false);
  expect(makerProfileUpdateSchema.safeParse({ websiteUrl: "ftp://example.cv" }).success).toBe(false);
});

it("omits invalid legacy links when reading a profile", () => {
  expect(safeMakerLink("githubUrl", "https://github.com.other.example/maker")).toBeNull();
  expect(safeMakerLink("websiteUrl", null)).toBeNull();
  expect(safeMakerLink("githubUrl", "https://github.com/maker")).toBe("https://github.com/maker");
});
