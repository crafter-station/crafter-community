#!/usr/bin/env tsx
/**
 * scrape-phones.ts - script one-time para extraer numeros de WhatsApp Web
 *
 * Extrae los numeros de telefono de los participantes del grupo de WhatsApp
 * usando la sesion activa del dueno del grupo (no abre sesion nueva).
 * Los numeros quedan en data/phones.json (GITIGNORED - no commitar nunca).
 * En DB los telefonos se siembran con phoneVisible: false por default;
 * solo se muestran cuando el miembro reclama su perfil y lo habilita.
 *
 * Pre-requisitos:
 *   1. Abrir Chrome con remote debugging activo:
 *        google-chrome --remote-debugging-port=9222
 *        (Mac: open -a "Google Chrome" --args --remote-debugging-port=9222)
 *   2. Navegar a https://web.whatsapp.com y escanear el QR si hace falta.
 *   3. Ser admin del grupo para ver los numeros completos.
 *   4. Tener los binarios de playwright: pnpm exec playwright install chromium
 *
 * Uso:
 *   pnpm scrape-phones
 *
 * El script espera hasta 60 s a que WhatsApp Web cargue.
 * Hace scroll automatico en el panel de participantes para capturar todos.
 * Output: data/phones.json
 */

import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const GROUP_NAME = "Crafter Station";
const CDP_URL = "http://localhost:9222";
const OUT_PATH = path.join(process.cwd(), "data", "phones.json");
const MEMBERS_PATH = path.join(process.cwd(), "data", "members.json");

interface PhoneEntry {
  slug: string;
  name: string;
  phone: string;
}

function normalizeForMatch(s: string): string {
  return s
    .toLowerCase()
    .replace(/^~\s*/, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function matchWithMembers(raw: Array<{ name: string; phone: string }>): PhoneEntry[] {
  const membersRaw: Array<{ name: string; slug: string }> = JSON.parse(
    fs.readFileSync(MEMBERS_PATH, "utf-8")
  );
  return raw.map(({ name, phone }) => {
    const normalizedName = normalizeForMatch(name);
    const member = membersRaw.find((m) => normalizeForMatch(m.name) === normalizedName);
    return { slug: member?.slug ?? "", name, phone };
  });
}

async function main() {
  console.log(`Conectando a Chrome en ${CDP_URL}...`);
  const browser = await chromium.connectOverCDP(CDP_URL);
  const context = browser.contexts()[0];
  if (!context) {
    await browser.close();
    throw new Error(
      "No se encontro contexto de browser. Abri Chrome con --remote-debugging-port=9222."
    );
  }
  const page = context.pages()[0] ?? (await context.newPage());

  if (!page.url().includes("web.whatsapp.com")) {
    console.log("Navegando a WhatsApp Web...");
    await page.goto("https://web.whatsapp.com");
  }
  console.log("Esperando que WhatsApp Web cargue (max 60 s)...");
  await page.waitForSelector('[data-tab="3"], [aria-label="Search input textbox"]', {
    timeout: 60_000,
  });

  console.log(`Buscando el grupo "${GROUP_NAME}"...`);
  const searchBox = page
    .locator('[data-tab="3"], [aria-label="Search input textbox"]')
    .first();
  await searchBox.click();
  await searchBox.fill(GROUP_NAME);
  await page.waitForTimeout(1500);

  const groupResult = page
    .locator('[aria-label="Search results."] [role="listitem"]')
    .filter({ hasText: GROUP_NAME })
    .first();
  await groupResult.click();
  await page.waitForTimeout(2000);

  console.log("Abriendo info del grupo...");
  await page
    .locator('[data-testid="conversation-info-header"], header[data-testid="chatlist-header"]')
    .first()
    .click();
  await page.waitForTimeout(1500);

  const verTodosBtn = page
    .locator('span:has-text("Ver todos"), span:has-text("See all")')
    .first();
  if (await verTodosBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
    await verTodosBtn.click();
    await page.waitForTimeout(1500);
  }

  console.log("Extrayendo participantes con scroll automatico...");
  const rawResults: Array<{ name: string; phone: string }> = [];
  const seen = new Set<string>();
  let noNewCount = 0;
  let previousTotal = -1;

  while (noNewCount < 3) {
    const items = await page
      .locator('[data-testid="participant-list-item"], [data-testid="cell-frame-container"]')
      .all();

    for (const item of items) {
      const name = (
        await item
          .locator('[data-testid="cell-frame-title"], ._ao3e')
          .first()
          .textContent()
          .catch(() => "")
      ).trim();
      const subtitle = (
        await item
          .locator('[data-testid="cell-frame-secondary"], ._ao3f')
          .first()
          .textContent()
          .catch(() => "")
      ).trim();

      if (!name || seen.has(name)) continue;
      seen.add(name);

      const phoneRegex = /\+?\d[\d\s\-().]{7,}/;
      let phone = "";
      if (phoneRegex.test(name) && !/[a-zA-Z]{3,}/.test(name)) {
        phone = name.replace(/[^\d+]/g, "");
      } else if (phoneRegex.test(subtitle)) {
        const match = subtitle.match(phoneRegex);
        if (match) phone = match[0].replace(/[^\d+]/g, "");
      }
      rawResults.push({ name, phone });
    }

    if (rawResults.length === previousTotal) {
      noNewCount++;
    } else {
      noNewCount = 0;
      previousTotal = rawResults.length;
      console.log(`  Participantes: ${rawResults.length}`);
    }

    await page.evaluate(() => {
      const scrollables = document.querySelectorAll<HTMLElement>("[tabindex]");
      for (const el of Array.from(scrollables)) {
        if (el.scrollHeight > el.clientHeight + 10) {
          el.scrollBy(0, 400);
          break;
        }
      }
    });
    await page.waitForTimeout(600);
  }

  const withPhone = rawResults.filter((r) => r.phone !== "");
  console.log(`\nTotal participantes: ${rawResults.length}, con telefono: ${withPhone.length}`);

  const matched = matchWithMembers(rawResults);
  const withSlug = matched.filter((m) => m.slug);
  const withoutSlug = matched.filter((m) => !m.slug);
  console.log(`Matched con members.json: ${withSlug.length}/${rawResults.length}`);
  if (withoutSlug.length > 0) {
    console.warn(`Sin match: ${withoutSlug.map((m) => m.name).join(", ")}`);
  }

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(matched, null, 2));
  console.log(`\nGuardado en ${OUT_PATH}`);
  console.log("RECORDATORIO: phones.json en .gitignore - no commitar (PII).");
  console.log("\nProximo paso: pnpm seed  <- siembra en DB con phoneVisible: false");

  await browser.close();
}

main().catch((err) => {
  const error = err as NodeJS.ErrnoException;
  if (error.code === "ECONNREFUSED") {
    console.error(`No se pudo conectar a Chrome en ${CDP_URL}.`);
    console.error('Mac: open -a "Google Chrome" --args --remote-debugging-port=9222');
    console.error("Linux: google-chrome --remote-debugging-port=9222");
  } else {
    console.error("Error:", (err as Error).message);
  }
  process.exit(1);
});
