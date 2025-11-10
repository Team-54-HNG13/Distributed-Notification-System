// DATABASE_URL should be set via environment variable, e.g., in docker-compose.yml

import request from "supertest";
import Fastify from "fastify";
import appPlugin from "../app.js";
import { initDatabase, closePool } from "../src/db.js";

let app;
let templateId;

describe("Template Service Tests", () => {
  beforeAll(async () => {
    app = Fastify();
    await app.register(appPlugin);
    await initDatabase();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
    await closePool(); // Close database connection
  });

  test("should create a new template", async () => {
    const res = await request(app.server)
      .post("/templates")
      .send({
        name: "order_ready_email",
        language: "en",
        content: "Hi {{name}}, your order {{order_id}} is ready!"
      })
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBeTruthy();
    templateId = res.body.data.id;
  });

  test("should fetch all templates", async () => {
    const res = await request(app.server).get("/templates").expect(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  test("should fetch a single template by ID", async () => {
    const res = await request(app.server)
      .get(`/templates/${templateId}`)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(templateId);
  });

  test("should update a template", async () => {
    const res = await request(app.server)
      .put(`/templates/${templateId}`)
      .send({
        name: "order_ready_email_v2",
        language: "en",
        content: "Hey {{name}}, order {{order_id}} is now ready!"
      })
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toContain("_v2");
  });

  test("should render template correctly", async () => {
    const res = await request(app.server)
      .post("/templates/render")
      .send({
        template_id: templateId,
        variables: {
          name: "Alice",
          order_id: "XYZ123"
        }
      })
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.rendered).toContain("Alice");
    expect(res.body.data.rendered).toContain("XYZ123");
  });

  test("should delete template successfully", async () => {
    const res = await request(app.server)
      .delete(`/templates/${templateId}`)
      .expect(200);

    expect(res.body.success).toBe(true);
  });

  test("should return 404 when deleting non-existent template", async () => {
    const res = await request(app.server)
      .delete(`/templates/999`)
      .expect(404);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Template not found');
  });
});
