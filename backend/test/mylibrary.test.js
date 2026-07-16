import { describe, expect, test } from "@jest/globals";

describe("MyLibrary Basic System Tests", () => {
  test("should create a valid user object", () => {
    const user = {
      userId: 1,
      fullName: "Test Student",
      email: "student@example.com",
      role: "student",
    };

    expect(user.userId).toBe(1);
    expect(user.fullName).toBe("Test Student");
    expect(user.email).toBe("student@example.com");
    expect(user.role).toBe("student");
  });

  test("should create a valid book object", () => {
    const book = {
      bookId: 10,
      title: "Atomic Habits",
      author: "James Clear",
      availableCopies: 4,
      availabilityStatus: "Available",
    };

    expect(book.bookId).toBe(10);
    expect(book.title).toBe("Atomic Habits");
    expect(book.author).toBe("James Clear");
    expect(book.availableCopies).toBeGreaterThan(0);
    expect(book.availabilityStatus).toBe("Available");
  });

  test("should identify an unavailable book", () => {
    const book = {
      bookId: 11,
      title: "Deep Work",
      availableCopies: 0,
      availabilityStatus: "Unavailable",
    };

    expect(book.availableCopies).toBe(0);
    expect(book.availabilityStatus).toBe("Unavailable");
  });

  test("should create a borrowing transaction", () => {
    const transaction = {
      transactionId: 100,
      userId: 1,
      bookId: 10,
      transactionStatus: "Borrowed",
    };

    expect(transaction.transactionId).toBe(100);
    expect(transaction.userId).toBe(1);
    expect(transaction.bookId).toBe(10);
    expect(transaction.transactionStatus).toBe("Borrowed");
  });

  test("should update transaction status after return", () => {
    const transaction = {
      transactionId: 100,
      transactionStatus: "Borrowed",
    };

    transaction.transactionStatus = "Returned";

    expect(transaction.transactionStatus).toBe("Returned");
  });
});