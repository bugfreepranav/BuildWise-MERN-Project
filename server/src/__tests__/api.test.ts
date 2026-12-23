import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../app.js";
import { connectDatabase, disconnectDatabase } from "../config/db.js";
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
