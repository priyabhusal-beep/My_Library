import request from "supertest";
import app from "../server.js";

describe("Auth API Tests", () => {
  test("POST /api/auth/register should fail if required fields are missing", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({
        email: "test@gmail.com",
        password: "123456",
      });

    expect(res.statusCode).toBe(400);
  });

  test("POST /api/auth/login should fail with wrong credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({
        email: "wrong@gmail.com",
        password: "wrongpass",
      });

    expect([400, 401, 404]).toContain(res.statusCode);
  });
});