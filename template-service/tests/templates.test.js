import request from "supertest";
import buildApp from "../src/app.js";

let app;
let templateId;

beforeAll(async () => {
  app = await buildApp();
  await app.ready();
});

afterAll(async () => {
  await app.close();
});

describe("Template Service API", () => {

  test("should create a new template", async () => {
    const res = await request(app.server)
      .post("/templates")
      .send({
        name: "order_ready_email",
        content: "Hi {{name}}, your order {{order_id}} is ready!"
      })
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty("id");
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
});