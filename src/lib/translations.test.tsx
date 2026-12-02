import { expect, it } from "vitest";
import { useTranslation } from "./translations";

it("formats English messages without changing entered Malayalam text", () => {
  const { t } = useTranslation();
  expect(t("Returned {title}.", { title: "ബാല്യകാലസഖി" })).toBe("Returned ബാല്യകാലസഖി.");
  expect(t("{count} copies of {title}", { count: 0 })).toBe("0 copies of {title}");
});
