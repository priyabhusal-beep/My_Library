import {
  beforeEach,
  describe,
  expect,
  test,
  vi,
} from "vitest";

import {
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import Login from "../pages/Login";
import { authAPI } from "../api/api";

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("../api/api", () => ({
  authAPI: {
    login: vi.fn(),
    adminLogin: vi.fn(),
  },
}));

function renderLogin(setToken = vi.fn()) {
  render(
    <MemoryRouter>
      <Login setToken={setToken} />
    </MemoryRouter>,
  );

  return { setToken };
}

describe("Login Page Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("renders the login page correctly", () => {
    renderLogin();

    expect(
      screen.getByRole("heading", {
        name: /welcome back/i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText(
        /enter your email or phone number/i,
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText(/enter your password/i),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: /^login$/i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", {
        name: /forgot password/i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", {
        name: /register now/i,
      }),
    ).toBeInTheDocument();
  });

  test("allows the user to enter email and password", async () => {
    const user = userEvent.setup();

    renderLogin();

    const emailInput = screen.getByPlaceholderText(
      /enter your email or phone number/i,
    );

    const passwordInput = screen.getByPlaceholderText(
      /enter your password/i,
    );

    await user.type(emailInput, "student@example.com");
    await user.type(passwordInput, "student123");

    expect(emailInput).toHaveValue("student@example.com");
    expect(passwordInput).toHaveValue("student123");
  });

  test("logs in a student successfully", async () => {
    const user = userEvent.setup();
    const setToken = vi.fn();

    authAPI.login.mockResolvedValueOnce({
      data: {
        token: "student-token",
        user: {
          id: 1,
          fullName: "Test Student",
          email: "student@example.com",
          role: "student",
        },
      },
    });

    renderLogin(setToken);

    await user.type(
      screen.getByPlaceholderText(
        /enter your email or phone number/i,
      ),
      "student@example.com",
    );

    await user.type(
      screen.getByPlaceholderText(/enter your password/i),
      "student123",
    );

    await user.click(
      screen.getByRole("button", {
        name: /^login$/i,
      }),
    );

    await waitFor(() => {
      expect(authAPI.login).toHaveBeenCalledWith({
        email: "student@example.com",
        password: "student123",
      });
    });

    expect(setToken).toHaveBeenCalledWith(
      "student-token",
      expect.objectContaining({
        id: 1,
        role: "student",
      }),
    );

    expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
  });

  test("logs in the administrator successfully", async () => {
    const user = userEvent.setup();
    const setToken = vi.fn();

    authAPI.adminLogin.mockResolvedValueOnce({
      data: {
        token: "admin-token",
        user: {
          id: 2,
          email: "admin@mylibrary.com",
          role: "admin",
        },
      },
    });

    renderLogin(setToken);

    await user.type(
      screen.getByPlaceholderText(
        /enter your email or phone number/i,
      ),
      "admin@mylibrary.com",
    );

    await user.type(
      screen.getByPlaceholderText(/enter your password/i),
      "admin123",
    );

    await user.click(
      screen.getByRole("button", {
        name: /^login$/i,
      }),
    );

    await waitFor(() => {
      expect(authAPI.adminLogin).toHaveBeenCalledWith({
        email: "admin@mylibrary.com",
        password: "admin123",
      });
    });

    expect(setToken).toHaveBeenCalledWith(
      "admin-token",
      expect.objectContaining({
        id: 2,
        role: "admin",
      }),
    );

    expect(mockNavigate).toHaveBeenCalledWith("/admin", {
      replace: true,
    });

    expect(authAPI.login).not.toHaveBeenCalled();
  });

  test("shows an error when student login fails", async () => {
    const user = userEvent.setup();

    authAPI.login.mockRejectedValueOnce({
      response: {
        data: {
          error: "Invalid email or password.",
        },
      },
    });

    renderLogin();

    await user.type(
      screen.getByPlaceholderText(
        /enter your email or phone number/i,
      ),
      "wrong@example.com",
    );

    await user.type(
      screen.getByPlaceholderText(/enter your password/i),
      "wrongpassword",
    );

    await user.click(
      screen.getByRole("button", {
        name: /^login$/i,
      }),
    );

    expect(
      await screen.findByText("Invalid email or password."),
    ).toBeInTheDocument();

    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test("shows an error for an invalid student API response", async () => {
    const user = userEvent.setup();

    authAPI.login.mockResolvedValueOnce({
      data: {
        token: null,
        user: null,
      },
    });

    renderLogin();

    await user.type(
      screen.getByPlaceholderText(
        /enter your email or phone number/i,
      ),
      "student@example.com",
    );

    await user.type(
      screen.getByPlaceholderText(/enter your password/i),
      "student123",
    );

    await user.click(
      screen.getByRole("button", {
        name: /^login$/i,
      }),
    );

    expect(
      await screen.findByText("Invalid login response."),
    ).toBeInTheDocument();

    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test("displays loading state while login is processing", async () => {
    const user = userEvent.setup();

    let resolveLogin;

    authAPI.login.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveLogin = resolve;
        }),
    );

    renderLogin();

    await user.type(
      screen.getByPlaceholderText(
        /enter your email or phone number/i,
      ),
      "student@example.com",
    );

    await user.type(
      screen.getByPlaceholderText(/enter your password/i),
      "student123",
    );

    await user.click(
      screen.getByRole("button", {
        name: /^login$/i,
      }),
    );

    expect(
      screen.getByRole("button", {
        name: /logging in/i,
      }),
    ).toBeDisabled();

    resolveLogin({
      data: {
        token: "student-token",
        user: {
          id: 1,
          role: "student",
        },
      },
    });

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    });
  });
});