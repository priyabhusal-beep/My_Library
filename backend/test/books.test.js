import request from "supertest";
import app from "../server.js";

describe("Books API Tests", () => {
  test("GET /api/books should return books list", async () => {
    const res = await request(app).get("/api/books");

    expect(res.statusCode).toBe(200);
    expect(res.body).toBeDefined();
  });

  test("GET /api/books/categories should return categories", async () => {
    const res = await request(app).get("/api/books/categories");

    expect([200, 404]).toContain(res.statusCode);
  });
});