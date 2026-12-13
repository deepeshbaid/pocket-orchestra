import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
test("layer a beat, undo and reopen the share link, render PCM", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const on = page.locator('.cell[aria-pressed="true"]');
  await page.click("#clear");
  await expect(on).toHaveCount(0);
  await page.click("#record");
  await page.keyboard.press("g");
  await expect(page.locator(".cell.playing")).toHaveCount(6);
  await expect(on).toHaveCount(1);
  await page.click("#play");
  await page.click('.cell[data-row="1"][data-step="8"]');
  await expect(on).toHaveCount(2);
  await page.click("#undo");
  await expect(on).toHaveCount(1);
  const step = await on.getAttribute("data-step");
  await page.click("#share");
  await expect(page.locator("#notice")).toContainText("Link copied");
  const link = await page.evaluate(() => navigator.clipboard.readText());
  const next = await context.newPage();
  await next.goto(link);
  await expect(next.locator('.cell[aria-pressed="true"]')).toHaveAttribute(
    "data-step",
    step,
  );
  const downloading = next.waitForEvent("download");
  await next.click("#wav");
  const data = await readFile(await (await downloading).path());
  expect(data.subarray(0, 4).toString()).toBe("RIFF");
  expect(data.length).toBe(data.readUInt32LE(4) + 8);
  expect(data.subarray(44).some((x) => x !== 0)).toBeTruthy();
});
test("a mirrored flash triggers the kick and leaving stops the video track", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const a = document.createElement("canvas");
      a.width = 144;
      a.height = 96;
      const c = a.getContext("2d");
      setInterval(() => {
        c.fillStyle = "black";
        c.fillRect(0, 0, 144, 96);
        if (window.flashNow) {
          c.fillStyle = "white";
          c.fillRect(110, 15, 20, 20);
        }
      }, 40);
      const stream = a.captureStream(15);
      window.track = stream.getVideoTracks()[0];
      return stream;
    };
  });
  await page.click("#clear");
  await page.click("#camBtn");
  await page.click("#enable");
  await expect(page.locator("#camStatus")).toContainText("Motion active");
  await page.waitForFunction(
    () => document.querySelector("video").currentTime > 0.2,
  );
  await page.click("#record");
  await page.evaluate(() => (window.flashNow = true));
  await expect(page.locator('.cell[aria-pressed="true"]')).toHaveAttribute(
    "data-row",
    "0",
  );
  await page.click("#padsBtn");
  expect(await page.evaluate(() => window.track.readyState)).toBe("ended");
});
test("permission failure keeps the instrument usable", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      throw Error();
    };
  });
  await page.click("#camBtn");
  await page.click("#enable");
  await expect(page.locator("#camStatus")).toContainText("Camera unavailable");
  await page.click("#padsBtn");
  await page.click("#play");
  await expect(page.locator(".cell.playing")).toHaveCount(6);
});
