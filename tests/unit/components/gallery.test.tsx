import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Gallery } from "@/components/product/Gallery";
import { render } from "@testing-library/react";

describe("Gallery", () => {
  it("renders a single image without thumbnails", () => {
    render(
      <Gallery images={["/hero/hoodie.jpg"]} name="Hoodie" categoryId="apparel" />,
    );

    expect(screen.getByAltText("Hoodie")).toHaveAttribute("src", "/hero/hoodie.jpg");
    expect(screen.queryByRole("group", { name: "Product images" })).not.toBeInTheDocument();
  });

  it("switches the main image when a thumbnail is chosen", async () => {
    render(
      <Gallery
        images={["/hero/hoodie.jpg", "/hero/tee.jpg"]}
        name="Hoodie"
        categoryId="apparel"
      />,
    );

    expect(screen.getByRole("button", { name: "Show image 1" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Show image 2" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );

    await userEvent.click(screen.getByRole("button", { name: "Show image 2" }));

    expect(screen.getByRole("button", { name: "Show image 2" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getAllByAltText("Hoodie")[0]).toHaveAttribute("src", "/hero/tee.jpg");
  });
});
