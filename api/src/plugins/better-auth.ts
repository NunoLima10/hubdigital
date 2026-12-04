import { auth } from "@/lib/auth";
import { UserRole } from "@/lib/plugins/admin";
import { fromNodeHeaders } from "better-auth/node";
import { FastifyInstance, FastifyRequest } from "fastify";
import fastifyPlugin from "fastify-plugin";
import { config } from "@/config";
import { users } from "@/db/schemas";
import { eq } from "drizzle-orm";

const PASSWORD_ENDPOINTS = new Set([
  "sign-in/email", "sign-up/email", "request-password-reset", "reset-password",
  "change-password", "set-password", "verify-password",
]);

const adminOrigin = new URL(config.ADMIN_URL).origin;

const PASSWORD_DISABLED = {
  error: { code: "EMAIL_PASSWORD_DISABLED", message: "Usa um dos provedores disponíveis para iniciar sessão." },
};

export type User = {
  id: string;
  role: UserRole;
} | null;

declare module "fastify" {
  interface FastifyRequest {
    user: User;
  }
}

const betterAuthPlugin = async (fastify: FastifyInstance) => {
  fastify.decorateRequest("session", null);

  fastify.get("/v1/auth-options", async (_request, reply) => {
    return reply.header("Cache-Control", "no-store").send({
      data: {
        emailPasswordEnabled: config.AUTH_EMAIL_PASSWORD_ENABLED,
        // Admins may always use password sign-in from the admin app; only the
        // admin UI reads this, the public site keeps using emailPasswordEnabled.
        adminPasswordEnabled: true,
        githubEnabled: config.AUTH_GITHUB_ENABLED,
      },
    });
  });

  fastify.addHook("onRequest", async (req: FastifyRequest) => {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
      return;
    }

    req.user = {
      id: session.user.id,
      role: session.user.role as UserRole,
    };
  });

  fastify.route({
    method: ["GET", "POST"],
    url: "/v1/auth/*",
    // preHandler, not onRequest: the JSON body (email) is only parsed by then.
    preHandler: async (request, reply) => {
      const endpoint = decodeURIComponent(new URL(request.url, "http://localhost").pathname)
        .replace(/\/+$/, "").slice("/v1/auth/".length);
      if (config.AUTH_EMAIL_PASSWORD_ENABLED) return;
      if (!(PASSWORD_ENDPOINTS.has(endpoint) || endpoint.startsWith("reset-password/"))) return;

      // Password auth is globally off, with one exception: sign-in/email for
      // users with role "admin", only from the admin origin. better-auth has
      // email/password always enabled; every other password endpoint
      // (sign-up, resets, changes) stays blocked here. Non-admin and unknown
      // emails get the same generic 403, so existence is not revealed.
      if (endpoint === "sign-in/email" && request.method === "POST" && request.headers.origin === adminOrigin) {
        const email = (request.body as { email?: unknown } | null)?.email;
        if (typeof email === "string") {
          const [row] = await request.db
            .select({ role: users.role })
            .from(users)
            .where(eq(users.email, email.trim().toLowerCase()))
            .limit(1);
          if (row?.role === "admin") return;
        }
      }
      return reply.code(403).send(PASSWORD_DISABLED);
    },
    async handler(request, reply) {
      try {
        const url = new URL(request.url, `http://${request.headers.host}`);

        const headers = new Headers();
        Object.entries(request.headers).forEach(([key, value]) => {
          if (value) headers.append(key, value.toString());
        });

        const req = new Request(url.toString(), {
          method: request.method,
          headers,
          body: request.body ? JSON.stringify(request.body) : undefined,
        });

        const response = await auth.handler(req);

        reply.status(response.status);
        response.headers.forEach((value, key) => reply.header(key, value));
        reply.send(response.body ? await response.text() : null);
      } catch (error) {
        fastify.log.error(error, "Authentication Error:");
        reply.status(500).send({
          error: "Internal authentication error",
          code: "AUTH_FAILURE",
        });
      }
    },
  });
};

export default fastifyPlugin(betterAuthPlugin, {
  name: "better-auth",
});
