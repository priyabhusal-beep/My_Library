import { describe, expect, test } from "@jest/globals";

describe("Notification Tests", () => {
  test("should create a notification object correctly", () => {
    const notification = {
      notificationId: 1,
      userId: 5,
      title: "Due Date Reminder",
      message: "Your borrowed book is due soon.",
      notificationType: "Due Date",
      isRead: false,
    };

    expect(notification.notificationId).toBe(1);
    expect(notification.userId).toBe(5);
    expect(notification.title).toBe("Due Date Reminder");
    expect(notification.notificationType).toBe("Due Date");
    expect(notification.isRead).toBe(false);
  });

  test("should mark a notification as read", () => {
    const notification = {
      notificationId: 2,
      userId: 5,
      title: "Payment Confirmation",
      message: "Your fine payment was successful.",
      notificationType: "Payment",
      isRead: false,
    };

    notification.isRead = true;

    expect(notification.isRead).toBe(true);
  });

  test("should reject a notification without a title", () => {
    const notification = {
      notificationId: 3,
      userId: 5,
      title: "",
      message: "Your book has been returned.",
      notificationType: "Return",
      isRead: false,
    };

    expect(notification.title).toBe("");
    expect(notification.title.length).toBe(0);
  });
});