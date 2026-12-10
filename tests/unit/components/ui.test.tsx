import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Price } from "@/components/ui/Price";
import { Rating } from "@/components/ui/Rating";

describe("Button", () => {
  it("renders variants, icons, and handles clicks", async () => {
    const onClick = vi.fn();
    render(
      <Button leftIcon={<span>L</span>} rightIcon={<span>R</span>} onClick={onClick}>
        Save
      </Button>,
    );

    await userEvent.click(screen.getByRole("button", { name: /save/i }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByText("L")).toBeInTheDocument();
    expect(screen.getByText("R")).toBeInTheDocument();
  });

  it("shows a loading state and disables the button", () => {
    render(<Button loading>Place order</Button>);

    const button = screen.getByRole("button", { name: /place order/i });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });
});

describe("Input, Textarea, and Select", () => {
  it("associates labels, hints, and errors", () => {
    render(
      <>
        <Input id="name" label="Full name" hint="As printed on your ID" required />
        <Input id="phone" label="Mobile" error="Enter a valid number" />
        <Textarea id="notes" label="Notes" hint="Optional" />
        <Select id="governorate" label="Governorate" required>
          <option>Cairo</option>
        </Select>
      </>,
    );

    const name = screen.getByLabelText(/full name/i);
    expect(name).toBeRequired();
    expect(name).toHaveAccessibleDescription("As printed on your ID");

    const phone = screen.getByLabelText(/mobile/i);
    expect(phone).toHaveAttribute("aria-invalid", "true");
    expect(phone).toHaveAccessibleDescription("Enter a valid number");

    expect(screen.getByLabelText(/notes/i)).toHaveAccessibleDescription("Optional");
    expect(screen.getByLabelText(/governorate/i)).toBeRequired();
  });
});

describe("Price", () => {
  it("renders the price and an optional compare-at value", () => {
    render(<Price amount={620} compareAt={750} />);

    expect(screen.getByText("620")).toBeInTheDocument();
    expect(screen.getByText("EGP 750")).toHaveClass("line-through");
  });

  it("omits compare-at when it is not a discount", () => {
    render(<Price amount={620} compareAt={500} />);
    expect(screen.queryByText("500")).not.toBeInTheDocument();
  });
});

describe("Rating", () => {
  it("exposes an accessible rating label", () => {
    render(<Rating value={4.7} count={86} />);

    expect(screen.getByLabelText("Rated 4.7 out of 5 from 86 reviews")).toBeInTheDocument();
    expect(screen.getByText("4.7 (86)")).toBeInTheDocument();
  });
});

describe("Badge", () => {
  it("renders its content", () => {
    render(<Badge tone="warning">Limited</Badge>);
    expect(screen.getByText("Limited")).toBeInTheDocument();
  });
});

describe("EmptyState", () => {
  it("renders a title, description, and optional action", () => {
    render(
      <EmptyState
        title="Nothing here"
        description="Try another search"
        actionHref="/store"
        actionLabel="Browse products"
      />,
    );

    expect(screen.getByRole("heading", { name: "Nothing here" })).toBeInTheDocument();
    expect(screen.getByText("Try another search")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Browse products" })).toHaveAttribute(
      "href",
      "/store",
    );
  });
});
