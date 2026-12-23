import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../app.js";
import { connectDatabase, disconnectDatabase } from "../config/db.js";
import { signAuthToken } from "../middleware/auth.js";
import { EstimateModel } from "../models/Estimate.js";
import { InquiryModel } from "../models/Inquiry.js";
import { ProjectModel } from "../models/Project.js";
import { UserModel } from "../models/User.js";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret-with-at-least-32-characters-1234";

let mongod: MongoMemoryServer;
const app = createApp();

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDatabase(mongod.getUri());
}, 120_000);

beforeEach(async () => {
  await Promise.all([
    UserModel.deleteMany({}),
    ProjectModel.deleteMany({}),
    EstimateModel.deleteMany({}),
    InquiryModel.deleteMany({}),
  ]);
});

afterEach(() => {
  delete process.env.GEMINI_API_KEY;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

afterAll(async () => {
  await disconnectDatabase();
  if (mongod) {
    await mongod.stop();
  }
});

describe("BuildWise MERN API", () => {
  it("reports healthy status with connected MongoDB", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      ok: true,
      service: "buildwise-api",
      db: "connected",
    });
  });

  it("handles register, duplicate conflict, login, cookie auth, and logout", async () => {
    const agent = request.agent(app);

    const reg = await agent.post("/api/auth/register").send({
      name: "Pranav Ranjan",
      email: "pranav@example.com",
      password: "Password123!",
    });

    expect(reg.status).toBe(201);
    expect(reg.body.user.email).toBe("pranav@example.com");
    expect(reg.body.user.passwordHash).toBeUndefined();
    const setCookieHeader = reg.headers["set-cookie"] as unknown;
    const cookies = Array.isArray(setCookieHeader)
      ? setCookieHeader.join(";")
      : String(setCookieHeader ?? "");
    expect(cookies).toContain("HttpOnly");

    const dup = await request(app).post("/api/auth/register").send({
      name: "Duplicate",
      email: "pranav@example.com",
      password: "Password123!",
    });
    expect(dup.status).toBe(409);
    expect(dup.body.code).toBe("EMAIL_EXISTS");

    const meAuthed = await agent.get("/api/auth/me");
    expect(meAuthed.status).toBe(200);
    expect(meAuthed.body.user.name).toBe("Pranav Ranjan");

    const badLogin = await request(app).post("/api/auth/login").send({
      email: "pranav@example.com",
      password: "wrong-password",
    });
    expect(badLogin.status).toBe(401);

    await agent.post("/api/auth/logout").expect(200);
    await agent.get("/api/auth/me").expect(401);
  });

  it("enforces authentication and strict cross-user ownership on projects and estimates", async () => {
    await request(app).get("/api/projects").expect(401);
    await request(app).get("/api/estimates").expect(401);

    const userA = request.agent(app);
    const userB = request.agent(app);

    await userA
      .post("/api/auth/register")
      .send({ name: "User A", email: "a@example.com", password: "Password123!" })
      .expect(201);
    await userB
      .post("/api/auth/register")
      .send({ name: "User B", email: "b@example.com", password: "Password123!" })
      .expect(201);

    const createdProj = await userA
      .post("/api/projects")
      .send({
        name: "Kanke Duplex",
        location: "Ranchi",
        constructionType: "Villa / Duplex",
      })
      .expect(201);

    const projectId = createdProj.body.project._id as string;

    // User B cannot list, view, update, delete, or attach estimates to User A's project.
    const listB = await userB.get("/api/projects").expect(200);
    expect(listB.body.projects).toHaveLength(0);

    await userB.get(`/api/projects/${projectId}`).expect(404);
    await userB.patch(`/api/projects/${projectId}`).send({ name: "Hijack" }).expect(404);
    await userB.delete(`/api/projects/${projectId}`).expect(404);

    // Empty PATCH body must be rejected cleanly by updateProjectSchema.
    const emptyPatch = await userA.patch(`/api/projects/${projectId}`).send({});
    expect(emptyPatch.status).toBe(400);
    expect(emptyPatch.body.code).toBe("VALIDATION_ERROR");

    // Partial PATCH (rename) must preserve omitted fields instead of resetting defaults.
    const renamePatch = await userA
      .patch(`/api/projects/${projectId}`)
      .send({ name: "Kanke Luxury Duplex" })
      .expect(200);
    expect(renamePatch.body.project.name).toBe("Kanke Luxury Duplex");
    expect(renamePatch.body.project.location).toBe("Ranchi");
    expect(renamePatch.body.project.constructionType).toBe("Villa / Duplex");

    // Invalid ObjectId returns 400.
    await userA.get("/api/projects/not-an-id").expect(400);

    // Server recomputes totals regardless of any tampered fields in request body.
    const estRes = await userA
      .post("/api/estimates")
      .send({
        label: "Commercial Test",
        projectId,
        input: {
          area: 1500,
          type: "Commercial",
          quality: "Standard",
          locationTier: "Tier 2 (City)",
          floors: 2,
          includeContingency: false,
        },
        result: { totalCost: 1 },
      })
      .expect(201);

    const estimateId = estRes.body.estimate._id as string;
    expect(estRes.body.estimate.result.totalCost).toBe(8043750);

    // User B cannot attach to User A's project or access/delete User A's estimate.
    await userB
      .post("/api/estimates")
      .send({
        projectId,
        input: {
          area: 1000,
          type: "Residential",
          quality: "Standard",
          locationTier: "Tier 2 (City)",
          floors: 1,
          includeContingency: false,
        },
      })
      .expect(404);

    await userB.get(`/api/estimates/${estimateId}`).expect(404);
    await userB.delete(`/api/estimates/${estimateId}`).expect(404);

    // Deleting parent project unlinks the estimate while preserving it.
    await userA.delete(`/api/projects/${projectId}`).expect(200);
    const estAfterProjDelete = await userA
      .get(`/api/estimates/${estimateId}`)
      .expect(200);
    expect(estAfterProjDelete.body.estimate.project).toBeNull();
  });

  it("validates and stores public contact inquiries", async () => {
    await request(app)
      .post("/api/inquiries")
      .send({
        name: "A",
        email: "bad",
        phone: "123",
        message: "hi",
      })
      .expect(400);

    const ok = await request(app)
      .post("/api/inquiries")
      .send({
        name: "Pranav Ranjan",
        email: "pranav@example.com",
        phone: "+91 9876543210",
        message: "Need a 2-floor commercial building estimate in Ranchi.",
      })
      .expect(201);

    expect(ok.body.inquiry.status).toBe("new");
    expect(await InquiryModel.countDocuments()).toBe(1);
  });

  it("runs deterministic scope/budget analysis and optional Gemini narrative with graceful fallback", async () => {
    await request(app).post("/api/advisor/analyze").send({}).expect(400);

    const detRes = await request(app)
      .post("/api/advisor/analyze")
      .send({
        brief: "1800 sq ft G+1 duplex villa in Ranchi within 65 lakh",
      })
      .expect(200);

    expect(detRes.body.mode).toBe("deterministic");
    expect(detRes.body.narrative).toBeNull();
    expect(detRes.body.estimate.area).toBe(1800);
    expect(detRes.body.estimate.floors).toBe(2);
    expect(detRes.body.estimate.type).toBe("Villa / Duplex");
    expect(detRes.body.advisory.budgetStatus).toBe("over");
    expect(detRes.body.advisory.recommendations.length).toBeGreaterThan(0);

    // When both brief and explicit input are sent, parsedBrief is omitted so tags match estimate.
    const overrideRes = await request(app)
      .post("/api/advisor/analyze")
      .send({
        brief: "3000 sq ft commercial office in Delhi",
        input: {
          area: 1000,
          type: "Residential",
          quality: "Basic",
          locationTier: "Tier 3 (Town)",
          floors: 1,
          includeContingency: false,
        },
      })
      .expect(200);

    expect(overrideRes.body.parsedBrief).toBeNull();
    expect(overrideRes.body.estimate.area).toBe(1000);
    expect(overrideRes.body.estimate.type).toBe("Residential");

    // Optional Gemini narrative enrichment when GEMINI_API_KEY is configured.
    process.env.GEMINI_API_KEY = "test-gemini-key";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [{ text: "- Focus on standard finishes to save budget." }],
                },
              },
            ],
          }),
          { status: 200, headers: { "content-type": "application/json" } }
        )
      )
    );

    try {
      const aiRes = await request(app)
        .post("/api/advisor/analyze")
        .send({
          brief: "1800 sq ft G+1 duplex villa in Ranchi within 65 lakh",
        })
        .expect(200);

      expect(aiRes.body.mode).toBe("ai+deterministic");
      expect(aiRes.body.narrative).toContain("standard finishes");

      // Upstream error falls back cleanly to deterministic output without failing request.
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(new Response("upstream error", { status: 503 }))
      );

      const fallbackRes = await request(app)
        .post("/api/advisor/analyze")
        .send({
          brief: "1800 sq ft G+1 duplex villa in Ranchi within 65 lakh",
        })
        .expect(200);

      expect(fallbackRes.body.mode).toBe("deterministic");
      expect(fallbackRes.body.narrative).toBeNull();
    } finally {
      delete process.env.GEMINI_API_KEY;
      vi.unstubAllGlobals();
    }
  });
});

describe("BuildWise API contract tests", () => {
  it("validates auth payloads, normalizes emails, and returns stable error codes", async () => {
    const badReg = await request(app)
      .post("/api/auth/register")
      .send({ name: "A", email: "not-an-email", password: "short" });
    expect(badReg.status).toBe(400);
    expect(badReg.body.code).toBe("VALIDATION_ERROR");
    expect(badReg.body.details).toBeDefined();

    const agent = request.agent(app);
    const reg = await agent.post("/api/auth/register").send({
      name: "  Alice Builder  ",
      email: "  ALICE@EXAMPLE.COM  ",
      password: "Password123!",
    });
    expect(reg.status).toBe(201);
    expect(Object.keys(reg.body.user).sort()).toEqual(["email", "id", "name"]);
    expect(reg.body.user.name).toBe("Alice Builder");
    expect(reg.body.user.email).toBe("alice@example.com");

    const unknownLogin = await request(app)
      .post("/api/auth/login")
      .send({ email: "ghost@example.com", password: "Password123!" });
    expect(unknownLogin.status).toBe(401);
    expect(unknownLogin.body.code).toBe("INVALID_CREDENTIALS");

    const badLoginBody = await request(app)
      .post("/api/auth/login")
      .send({ email: "bad", password: "" });
    expect(badLoginBody.status).toBe(400);
    expect(badLoginBody.body.code).toBe("VALIDATION_ERROR");

    const loginOk = await request(app)
      .post("/api/auth/login")
      .send({ email: "  ALICE@example.com ", password: "Password123!" });
    expect(loginOk.status).toBe(200);
    expect(Object.keys(loginOk.body.user).sort()).toEqual(["email", "id", "name"]);

    const logout = await agent.post("/api/auth/logout");
    expect(logout.status).toBe(200);
    expect(logout.body).toEqual({ ok: true });
  });

  it("maps concurrent Mongo 11000 duplicate-key races on /register to 409 EMAIL_EXISTS", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ name: "First", email: "race@example.com", password: "Password123!" })
      .expect(201);

    vi.spyOn(UserModel, "findOne").mockReturnValueOnce({
      lean: () => Promise.resolve(null),
    } as never);

    const raceRes = await request(app)
      .post("/api/auth/register")
      .send({ name: "Second", email: "race@example.com", password: "Password123!" });
    expect(raceRes.status).toBe(409);
    expect(raceRes.body.code).toBe("EMAIL_EXISTS");
  });

  it("rejects missing, tampered, and deleted-user session cookies on /api/auth/me", async () => {
    const missing = await request(app).get("/api/auth/me");
    expect(missing.status).toBe(401);
    expect(missing.body.code).toBe("UNAUTHORIZED");

    const tampered = await request(app)
      .get("/api/auth/me")
      .set("Cookie", "buildwise_token=not.a.valid.jwt");
    expect(tampered.status).toBe(401);
    expect(tampered.body.code).toBe("UNAUTHORIZED");

    const ghostToken = signAuthToken("507f1f77bcf86cd799439011");
    const deletedUser = await request(app)
      .get("/api/auth/me")
      .set("Cookie", `buildwise_token=${ghostToken}`);
    expect(deletedUser.status).toBe(401);
    expect(deletedUser.body.code).toBe("UNAUTHORIZED");
  });

  it("enforces project CRUD shapes, defaults, sorting, INVALID_ID, NOT_FOUND, and auth", async () => {
    const missingId = "507f1f77bcf86cd799439011";

    await request(app).post("/api/projects").send({ name: "No Auth" }).expect(401);
    await request(app).get(`/api/projects/${missingId}`).expect(401);
    await request(app).patch(`/api/projects/${missingId}`).send({ name: "Nope" }).expect(401);
    await request(app).delete(`/api/projects/${missingId}`).expect(401);

    const agent = request.agent(app);
    await agent
      .post("/api/auth/register")
      .send({ name: "Owner", email: "owner@example.com", password: "Password123!" })
      .expect(201);

    const first = await agent.post("/api/projects").send({ name: "Alpha Site" });
    expect(first.status).toBe(201);
    expect(first.body.project.location).toBe("");
    expect(first.body.project.description).toBe("");
    expect(first.body.project.constructionType).toBe("Residential");

    const second = await agent.post("/api/projects").send({
      name: "Beta Villa",
      location: "Jaipur",
      description: "Corner plot",
      constructionType: "Villa / Duplex",
    });
    expect(second.status).toBe(201);

    const list = await agent.get("/api/projects");
    expect(list.status).toBe(200);
    expect(list.body.projects.map((p: { name: string }) => p.name)).toEqual([
      "Beta Villa",
      "Alpha Site",
    ]);

    const badGet = await agent.get("/api/projects/bad-id");
    expect(badGet.status).toBe(400);
    expect(badGet.body.code).toBe("INVALID_ID");

    const badPatch = await agent.patch("/api/projects/bad-id").send({ name: "Valid Name" });
    expect(badPatch.status).toBe(400);
    expect(badPatch.body.code).toBe("INVALID_ID");

    const badDelete = await agent.delete("/api/projects/bad-id");
    expect(badDelete.status).toBe(400);
    expect(badDelete.body.code).toBe("INVALID_ID");

    const notFoundGet = await agent.get(`/api/projects/${missingId}`);
    expect(notFoundGet.status).toBe(404);
    expect(notFoundGet.body.code).toBe("NOT_FOUND");

    const notFoundPatch = await agent
      .patch(`/api/projects/${missingId}`)
      .send({ name: "Valid Name" });
    expect(notFoundPatch.status).toBe(404);
    expect(notFoundPatch.body.code).toBe("NOT_FOUND");

    const notFoundDelete = await agent.delete(`/api/projects/${missingId}`);
    expect(notFoundDelete.status).toBe(404);
    expect(notFoundDelete.body.code).toBe("NOT_FOUND");

    const del = await agent.delete(`/api/projects/${first.body.project._id as string}`);
    expect(del.status).toBe(200);
    expect(del.body).toEqual({ ok: true });
  });

  it("rejects invalid POST, empty PATCH, unknown-only PATCH, and invalid PATCH fields", async () => {
    const agent = request.agent(app);
    await agent
      .post("/api/auth/register")
      .send({ name: "Patcher", email: "patch@example.com", password: "Password123!" })
      .expect(201);

    const badCreate = await agent
      .post("/api/projects")
      .send({ name: "X", constructionType: "Spaceship" });
    expect(badCreate.status).toBe(400);
    expect(badCreate.body.code).toBe("VALIDATION_ERROR");

    const created = await agent
      .post("/api/projects")
      .send({
        name: "Base Project",
        location: "Ranchi",
        description: "Initial note",
        constructionType: "Commercial",
      })
      .expect(201);
    const projectId = created.body.project._id as string;

    for (const payload of [
      {},
      { unknownField: "ignored" },
      { name: "A" },
      { constructionType: "Warehouse" },
    ]) {
      const res = await agent.patch(`/api/projects/${projectId}`).send(payload);
      expect(res.status).toBe(400);
      expect(res.body.code).toBe("VALIDATION_ERROR");
    }

    const updated = await agent
      .patch(`/api/projects/${projectId}`)
      .send({ description: "Updated note" })
      .expect(200);
    expect(updated.body.project.name).toBe("Base Project");
    expect(updated.body.project.location).toBe("Ranchi");
    expect(updated.body.project.description).toBe("Updated note");
    expect(updated.body.project.constructionType).toBe("Commercial");
  });

  it("validates advisor inputs and handles input-only, targetBudgetInr override, and LLM fallbacks", async () => {
    for (const badBody of [
      {},
      { brief: "hi" },
      { brief: "1500 sq ft home", targetBudgetInr: -500 },
      { input: { area: -10, type: "Residential", quality: "Basic", locationTier: "Tier 2 (City)", floors: 1, includeContingency: false } },
    ]) {
      const res = await request(app).post("/api/advisor/analyze").send(badBody);
      expect(res.status).toBe(400);
      expect(res.body.code).toBe("VALIDATION_ERROR");
    }

    const inputOnly = await request(app)
      .post("/api/advisor/analyze")
      .send({
        input: {
          area: 1200,
          type: "Residential",
          quality: "Standard",
          locationTier: "Tier 2 (City)",
          floors: 1,
          includeContingency: false,
        },
        targetBudgetInr: 4_000_000,
      })
      .expect(200);
    expect(inputOnly.body.mode).toBe("deterministic");
    expect(inputOnly.body.parsedBrief).toBeNull();
    expect(inputOnly.body.narrative).toBeNull();
    expect(inputOnly.body.advisory.targetBudgetInr).toBe(4_000_000);

    const budgetOverride = await request(app)
      .post("/api/advisor/analyze")
      .send({
        brief: "1800 sq ft G+1 duplex villa in Ranchi within 65 lakh",
        targetBudgetInr: 12_000_000,
      })
      .expect(200);
    expect(budgetOverride.body.parsedBrief).not.toBeNull();
    expect(budgetOverride.body.advisory.targetBudgetInr).toBe(12_000_000);
    expect(budgetOverride.body.advisory.budgetStatus).toBe("within");

    process.env.GEMINI_API_KEY = "test-gemini-key";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ candidates: [] }), {
          status: 200,
          headers: { "content-type": "application/json" },
        })
      )
    );
    const emptyAi = await request(app)
      .post("/api/advisor/analyze")
      .send({ brief: "1500 sq ft standard home in Jaipur" })
      .expect(200);
    expect(emptyAi.body.mode).toBe("deterministic");
    expect(emptyAi.body.narrative).toBeNull();

    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new DOMException("aborted", "AbortError"))
    );
    const timeoutAi = await request(app)
      .post("/api/advisor/analyze")
      .send({ brief: "1500 sq ft standard home in Jaipur" })
      .expect(200);
    expect(timeoutAi.body.mode).toBe("deterministic");
    expect(timeoutAi.body.narrative).toBeNull();
  });

  it("emits draft-8 rate-limit headers on protected and public routers and 404 on unknown /api routes", async () => {
    const authRes = await request(app).get("/api/auth/me");
    expect(authRes.status).toBe(401);
    expect(authRes.headers["ratelimit"]).toBeTruthy();
    expect(authRes.headers["ratelimit-policy"]).toMatch(/1000/);

    const projRes = await request(app).get("/api/projects");
    expect(projRes.status).toBe(401);
    expect(projRes.headers["ratelimit"]).toBeTruthy();
    expect(projRes.headers["ratelimit-policy"]).toMatch(/1000/);

    const estRes = await request(app).get("/api/estimates");
    expect(estRes.status).toBe(401);
    expect(estRes.headers["ratelimit"]).toBeTruthy();
    expect(estRes.headers["ratelimit-policy"]).toMatch(/1000/);

    const advRes = await request(app).post("/api/advisor/analyze").send({});
    expect(advRes.status).toBe(400);
    expect(advRes.headers["ratelimit"]).toBeTruthy();
    expect(advRes.headers["ratelimit-policy"]).toMatch(/1000/);

    const unknown = await request(app).get("/api/does-not-exist");
    expect(unknown.status).toBe(404);
    expect(unknown.body.code).toBe("NOT_FOUND");
  });

  it("rejects disallowed CORS origins with 403 CORS_FORBIDDEN and preserves allowed origins", async () => {
    const blocked = await request(app)
      .get("/api/health")
      .set("Origin", "https://evil.example");
    expect(blocked.status).toBe(403);
    expect(blocked.body.code).toBe("CORS_FORBIDDEN");
    expect(blocked.headers["access-control-allow-origin"]).toBeUndefined();

    const allowed = await request(app)
      .get("/api/health")
      .set("Origin", "http://localhost:5173");
    expect(allowed.status).toBe(200);
    expect(allowed.headers["access-control-allow-origin"]).toBe(
      "http://localhost:5173"
    );
    expect(allowed.headers["access-control-allow-credentials"]).toBe("true");
  });
});
