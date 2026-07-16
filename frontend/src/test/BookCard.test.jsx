import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import { describe, expect, test, vi } from "vitest";
import BookCard from "../components/BookCard";

const mockBook = {
  book_id: 1,
  title: "Atomic Habits",
  author: "James Clear",
  category_name: "Self Help",
  availability_status: "Available",
  rating: 4.8,
  image_url: "/atomic-habits.jpg",
};

describe("BookCard Component", () => {
  test("displays book information", () => {
    render(
      <BrowserRouter>
        <BookCard book={mockBook} />
      </BrowserRouter>
    );

    expect(
      screen.getByText("Atomic Habits")
    ).toBeInTheDocument();

    expect(
      screen.getByText(/James Clear/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Available/i)
    ).toBeInTheDocument();
  });

  test("calls wishlist action when clicked", async () => {
    const user = userEvent.setup();
    const onWishlist = vi.fn();

    render(
      <BrowserRouter>
        <BookCard
          book={mockBook}
          onWishlist={onWishlist}
        />
      </BrowserRouter>
    );

    const wishlistButton = screen.getByRole("button", {
      name: /wishlist|favorite/i,
    });

    await user.click(wishlistButton);

    expect(onWishlist).toHaveBeenCalledWith(mockBook.book_id);
  });
});