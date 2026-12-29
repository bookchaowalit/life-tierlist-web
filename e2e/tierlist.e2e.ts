import { readFile } from "node:fs/promises";
import { type Page } from "@playwright/test";
import { expect, open, ready, test, watch } from "./fixtures";

const row = (page: Page, label: string) =>
  page.getByRole("list", { name: `แถว ${label}`, exact: true });
const chip = (page: Page, label: string) => page.getByRole("button", { name: label, exact: true });
const tab = (page: Page, name: string) =>
  page.getByRole("navigation", { name: "หมวด" }).getByRole("button", { name, exact: true });

/** Moves a chip the way a phone user does: tap it, then tap "ย้ายมาที่นี่" in the row. */
async function tapMove(page: Page, label: string, to: string) {
  await chip(page, label).click();
  await row(page, to).getByRole("button", { name: "ย้ายมาที่นี่" }).click();
}

/** The "..." menu of the open category, then one of its actions. */
async function menu(page: Page, action: string) {
  await page.getByRole("button", { name: "จัดการหมวด" }).click();
  await page.getByRole("button", { name: action, exact: true }).click();
}

test("a first visit shows a sample board; tap to rank, and the ranking is kept after reload", async ({
  page,
}) => {
  await open(page);
  await expect(page.getByRole("heading", { level: 2, name: "อาหารไทย" })).toBeVisible();
  await expect(row(page, "S")).toContainText("แกงเขียวหวาน");
  await expect(row(page, "ยังไม่จัด")).toContainText("ส้มตำ");

  await chip(page, "ส้มตำ").click();
  await expect(page.getByText("เลือกอยู่: ส้มตำ")).toBeVisible();
  await row(page, "S").getByRole("button", { name: "ย้ายมาที่นี่" }).click();
  await expect(row(page, "S")).toContainText("ส้มตำ");
  await expect(row(page, "ยังไม่จัด")).not.toContainText("ส้มตำ");
  await expect(page.getByTestId("board-announcer")).toHaveText("ย้าย ส้มตำ ไปแถว S แล้ว");

  await page.reload();
  await ready(page);
  await expect(row(page, "S")).toContainText("ส้มตำ");
  await expect(row(page, "S")).toContainText("แกงเขียวหวาน");
});

test("keyboard only: select with Enter, move with Enter, cancel with the Cancel button", async ({
  page,
}) => {
  await open(page);
  await chip(page, "ผัดไทย").focus();
  await page.keyboard.press("Enter");
  await expect(chip(page, "ผัดไทย")).toHaveAttribute("aria-pressed", "true");
  await row(page, "B").getByRole("button", { name: "ย้ายมาที่นี่" }).focus();
  await page.keyboard.press("Enter");
  await expect(row(page, "B")).toContainText("ผัดไทย");
  await chip(page, "ส้มตำ").click();
  await page.getByRole("button", { name: "ยกเลิก" }).click();
  await expect(page.getByText("เลือกอยู่")).toHaveCount(0);
});

test("drag and drop with the mouse moves an item between rows", async ({ page, isMobile }) => {
  test.skip(isMobile, "dragging with a mouse is a desktop way to move; phones tap");
  await open(page);
  await chip(page, "ส้มตำ").dragTo(row(page, "A"));
  await expect(row(page, "A")).toContainText("ส้มตำ");
  await expect(row(page, "ยังไม่จัด")).not.toContainText("ส้มตำ");
  await chip(page, "ส้มตำ").dragTo(row(page, "ยังไม่จัด"));
  await expect(row(page, "ยังไม่จัด")).toContainText("ส้มตำ");
});

test("categories and items: add, rename, rename a row, remove an item, reset, delete", async ({
  page,
}) => {
  await open(page);
  await page.getByRole("button", { name: "+ หมวดใหม่" }).click();
  const create = page.getByRole("dialog", { name: "สร้างหมวดใหม่" });
  await expect(create.getByRole("textbox")).toBeFocused();
  await page.keyboard.type("หนัง");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 2, name: "หนัง" })).toBeVisible();
  await expect(page.getByText("ยังไม่มีของในหมวดนี้ เพิ่มได้ด้านล่าง")).toBeVisible();

  const add = page.getByLabel("เพิ่มของในหมวดนี้");
  await add.fill("Inception");
  await add.press("Enter");
  await add.fill("   ");
  await add.press("Enter");
  await add.fill("Dune");
  await page.getByRole("button", { name: "เพิ่ม", exact: true }).click();
  await expect(row(page, "ยังไม่จัด")).toContainText("Inception");
  await expect(row(page, "ยังไม่จัด")).toContainText("Dune");
  await expect(row(page, "ยังไม่จัด").getByRole("listitem")).toHaveCount(2);

  await tapMove(page, "Dune", "C");
  await page.getByRole("button", { name: "แถว C แตะเพื่อแก้ชื่อ" }).click();
  await page.getByRole("dialog", { name: "แก้ชื่อแถว C" }).getByRole("textbox").fill("โอเค");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "แถว โอเค แตะเพื่อแก้ชื่อ" })).toBeVisible();

  await menu(page, "แก้ชื่อหมวด");
  await page.getByRole("dialog", { name: "แก้ชื่อหมวด" }).getByRole("textbox").fill("หนังดี");
  await page.keyboard.press("Enter");
  await expect(tab(page, "หนังดี")).toBeVisible();

  await chip(page, "Inception").click();
  await page.getByRole("button", { name: "ลบชิ้นนี้" }).click();
  await expect(chip(page, "Inception")).toHaveCount(0);

  await menu(page, "ล้างอันดับ");
  await expect(row(page, "ยังไม่จัด")).toContainText("Dune");

  // Every edit so far is still there after a reload.
  await page.reload();
  await ready(page);
  await expect(tab(page, "หนังดี")).toBeVisible();
  await tab(page, "หนังดี").click();
  await expect(row(page, "ยังไม่จัด")).toContainText("Dune");
  await expect(chip(page, "Inception")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "แถว โอเค แตะเพื่อแก้ชื่อ" })).toBeVisible();

  // A second new category: after the last reload it shows that the saved board has been read.
  await page.getByRole("button", { name: "+ หมวดใหม่" }).click();
  await page.getByRole("dialog").getByRole("textbox").fill("ยังอยู่");
  await page.keyboard.press("Enter");
  await expect(tab(page, "ยังอยู่")).toBeVisible();
  await tab(page, "หนังดี").click();

  await menu(page, "ลบหมวด");
  const confirm = page.getByRole("dialog", { name: 'ลบหมวด "หนังดี"?' });
  await page.keyboard.press("Escape");
  await expect(confirm).toHaveCount(0);
  await expect(tab(page, "หนังดี")).toBeVisible();
  await menu(page, "ลบหมวด");
  await page.getByRole("button", { name: "ลบหมวด", exact: true }).last().click();
  await expect(tab(page, "หนังดี")).toHaveCount(0);

  await page.reload();
  await ready(page);
  await expect(tab(page, "ยังอยู่")).toBeVisible();
  await expect(tab(page, "หนังดี")).toHaveCount(0);
  await expect(tab(page, "อาหารไทย")).toBeVisible();
});

test("the overview shows every category and opens one", async ({ page }) => {
  await open(page);
  await tab(page, "ภาพรวม").click();
  await expect(page.getByRole("heading", { level: 2, name: "ภาพรวมทุกหมวด" })).toBeVisible();
  const food = page
    .getByRole("listitem")
    .filter({ hasText: "อาหารไทย" })
    .filter({ hasText: "จัดแล้ว" });
  await expect(food).toContainText("จัดแล้ว 2/6");
  await expect(food.getByRole("img")).toHaveAccessibleName(/S 1, A 1, B 0, C 0, D 0, ยังไม่จัด 4/);
  await food.getByRole("button", { name: "เปิดหมวดนี้" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "อาหารไทย" })).toBeVisible();
});

test("a backup moves the board to another browser; a wrong file or damaged data breaks nothing", async ({
  page,
  browser,
  baseURL,
}) => {
  await open(page);
  await page.getByRole("button", { name: "+ หมวดใหม่" }).click();
  await page.getByRole("dialog").getByRole("textbox").fill("เพลง ♪");
  await page.keyboard.press("Enter");
  for (const song of ["ลมหนาว", "ฝนตก"]) {
    await page.getByLabel("เพิ่มของในหมวดนี้").fill(song);
    await page.getByLabel("เพิ่มของในหมวดนี้").press("Enter");
  }
  await tapMove(page, "ลมหนาว", "S");
  await expect(row(page, "S")).toContainText("ลมหนาว");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "ดาวน์โหลด JSON" }).click();
  const file = await (await download).path();
  expect(await readFile(file, "utf8")).toContain("เพลง ♪");
  await expect(page.getByText("ดาวน์โหลดไฟล์สำรองแล้ว")).toBeVisible();

  const other = await browser.newContext({ baseURL });
  const second = await other.newPage();
  const check = await watch(second, baseURL!);
  await open(second);
  await second.getByRole("button", { name: "นำเข้า JSON" }).click();
  await second.locator('input[type="file"]').setInputFiles(file);
  const ask = second.getByRole("dialog", { name: "นำเข้าไฟล์สำรอง?" });
  await ask.getByRole("button", { name: "ยกเลิก" }).click();
  await expect(tab(second, "เพลง ♪")).toHaveCount(0);
  await second.locator('input[type="file"]').setInputFiles(file);
  await second.getByRole("button", { name: "แทนที่ข้อมูล" }).click();
  await expect(second.getByText("นำเข้าแล้ว")).toBeVisible();
  await expect(tab(second, "เพลง ♪")).toBeVisible();
  await second.reload();
  await ready(second);
  await expect(tab(second, "เพลง ♪")).toBeVisible();
  await tab(second, "เพลง ♪").click();
  await expect(row(second, "S").getByRole("listitem")).toHaveText(["ลมหนาว"]);
  await expect(row(second, "ยังไม่จัด").getByRole("listitem")).toHaveText(["ฝนตก"]);
  await check();

  await second.locator('input[type="file"]').setInputFiles({
    name: "photo.json",
    mimeType: "application/json",
    buffer: Buffer.from("not json"),
  });
  await expect(second.getByText("ไฟล์นี้ไม่ใช่ไฟล์สำรองของ Tier List")).toBeVisible();
  await expect(tab(second, "เพลง ♪")).toBeVisible();

  await second.evaluate(() => localStorage.setItem("tierlist:v1", "{broken"));
  await second.reload();
  await ready(second);
  await expect(tab(second, "อาหารไทย")).toBeVisible();
  await expect(tab(second, "เพลง ♪")).toHaveCount(0);
  await other.close();
});

test("a change in one tab shows in another tab without losing either", async ({
  page,
  context,
}) => {
  await open(page);
  const other = await context.newPage();
  await open(other);
  await tapMove(page, "ส้มตำ", "S");
  await expect(row(other, "S")).toContainText("ส้มตำ");
  await other.getByRole("button", { name: "+ หมวดใหม่" }).click();
  await other.getByRole("dialog").getByRole("textbox").fill("เกม");
  await other.keyboard.press("Enter");
  await expect(tab(page, "เกม")).toBeVisible();
  await expect(row(page, "S")).toContainText("ส้มตำ");
});

test("full storage is said, not hidden, until a board that is saved is shown", async ({
  page,
  context,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("full", "QuotaExceededError");
    };
  });
  await open(page);
  await tapMove(page, "ส้มตำ", "S");
  await expect(row(page, "S")).toContainText("ส้มตำ");
  const warning = page.getByRole("alert").filter({ hasText: "บันทึกลงเบราว์เซอร์ไม่ได้" });
  await expect(warning).toBeVisible();

  // Another tab can save: this one shows that board, which is stored, so the warning goes.
  const other = await context.newPage();
  await open(other);
  await tapMove(other, "ส้มตำ", "A");
  await expect(row(page, "A")).toContainText("ส้มตำ");
  await expect(warning).toHaveCount(0);
});

test("security headers on a static host, and a real 404 page", async ({ request }) => {
  const home = await request.get("/");
  expect(home.headers()).toMatchObject({
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
  });
  expect(home.headers()["content-security-policy"]).toBe(
    "frame-ancestors 'self' https://bookchaowalit.com https://*.bookchaowalit.com",
  );
  const missing = await request.get("/no-such-page/");
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain("ไม่พบหน้านี้");
  expect((await request.get("/robots.txt")).status()).toBe(200);
});

test("on a short screen the not-saved warning is in view and leaves controls reachable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 500 });
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("full", "QuotaExceededError");
    };
  });
  await open(page);
  await chip(page, "ส้มตำ").click();
  await row(page, "S").getByRole("button", { name: "ย้ายมาที่นี่" }).click();
  const warning = page.getByRole("alert").filter({ hasText: "บันทึกลงเบราว์เซอร์ไม่ได้" });
  await expect(warning).toBeInViewport({ ratio: 1 });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(warning).toBeInViewport({ ratio: 1 });
  // A control reached with the keyboard is scrolled clear of the warning.
  const add = page.getByLabel("เพิ่มของในหมวดนี้");
  await add.focus();
  await expect
    .poll(async () => {
      const field = (await add.boundingBox())!;
      const box = (await warning.boundingBox())!;
      return field.y + field.height <= box.y || field.y >= box.y + box.height;
    })
    .toBe(true);
});
