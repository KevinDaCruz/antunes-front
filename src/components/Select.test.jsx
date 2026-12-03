import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Select from "./Select";

const OPTIONS = [
  { value: "", label: "Tous" },
  { value: "Neuf", label: "Neuf" },
  { value: "Occasion", label: "Occasion" },
];

function Field({ onChange = () => {}, ...props }) {
  const [value, setValue] = useState("");
  return (
    <>
      <label htmlFor="etat">État</label>
      <Select
        id="etat"
        value={value}
        onChange={(nextValue) => {
          setValue(nextValue);
          onChange(nextValue);
        }}
        options={OPTIONS}
        {...props}
      />
    </>
  );
}

describe("Select", () => {
  it("opens a styled list and picks an option with the mouse", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Field onChange={onChange} />);

    const combobox = screen.getByRole("combobox", { name: "État" });
    expect(combobox).toHaveAttribute("aria-expanded", "false");

    await user.click(combobox);
    expect(combobox).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("option", { name: "Tous" })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    await user.click(screen.getByRole("option", { name: "Occasion" }));

    expect(onChange).toHaveBeenCalledWith("Occasion");
    expect(combobox).toHaveTextContent("Occasion");
    expect(combobox).toHaveAttribute("aria-expanded", "false");
    expect(combobox).toHaveFocus();
  });

  it("can be used with the keyboard only", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Field onChange={onChange} />);

    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("listbox")).toBeVisible();

    await user.keyboard("{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith("Neuf");

    await user.keyboard("{Enter}{End}{Escape}");
    expect(screen.getByRole("listbox", { hidden: true })).not.toBeVisible();
    expect(onChange).toHaveBeenCalledTimes(1);

    await user.keyboard("o");
    expect(onChange).toHaveBeenLastCalledWith("Occasion");
  });

  it("shows the placeholder until a value is chosen", () => {
    render(
      <>
        <label htmlFor="categorie">Catégorie</label>
        <Select
          id="categorie"
          value=""
          onChange={() => {}}
          placeholder="Choisir une catégorie"
          options={[{ value: "Audio", label: "Audio" }]}
        />
      </>,
    );

    expect(
      screen.getByRole("combobox", { name: "Catégorie" }),
    ).toHaveTextContent("Choisir une catégorie");
  });

  it("closes when clicking outside", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Field />
        <p>Ailleurs</p>
      </>,
    );

    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByText("Ailleurs"));

    expect(screen.getByRole("combobox")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });
});
