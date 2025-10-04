import { FastifyRequest, FastifyReply } from "fastify";

export const apiKeyAuth =
  (config: any) =>
  async (req: FastifyRequest, reply: FastifyReply, done: () => void) => {
    // Public endpoints that don't require authentication
    if (["/", "/health"].includes(req.url) || req.url.startsWith("/ui")) {
      return done();
    }

    const apiKey = config.APIKEY;
    const exposureProtection = config.EXPOSURE_PROTECTION !== false;

    if (!apiKey) {
      // When exposure protection is enabled, apply CORS restrictions
      if (exposureProtection) {
        // If no API key is set, enable CORS for local
        const allowedOrigins = [
          `http://127.0.0.1:${config.PORT || 3456}`,
          `http://localhost:${config.PORT || 3456}`,
        ];
        if (req.headers.origin && !allowedOrigins.includes(req.headers.origin)) {
          reply.status(403).send("CORS not allowed for this origin");
          return;
        } else {
          reply.header('Access-Control-Allow-Origin', `http://127.0.0.1:${config.PORT || 3456}`);
          reply.header('Access-Control-Allow-Origin', `http://localhost:${config.PORT || 3456}`);
        }
      }
      // When exposure protection is disabled, skip CORS restrictions but warn
      else {
        console.warn("⚠️ Security warning: CORS restrictions disabled due to EXPOSURE_PROTECTION=false");
      }
      return done();
    }

    const authHeaderValue =
      req.headers.authorization || req.headers["x-api-key"];
    const authKey: string = Array.isArray(authHeaderValue)
      ? authHeaderValue[0]
      : authHeaderValue || "";
    if (!authKey) {
      reply.status(401).send("APIKEY is missing");
      return;
    }
    let token = "";
    if (authKey.startsWith("Bearer")) {
      token = authKey.split(" ")[1];
    } else {
      token = authKey;
    }

    if (token !== apiKey) {
      reply.status(401).send("Invalid API key");
      return;
    }

    done();
  };
