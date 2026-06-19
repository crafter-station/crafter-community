#!/usr/bin/env tsx
/**
 * scrape-phones.ts — Script one-time para extraer números de teléfono de WhatsApp Web
 *
 * Extrae los números de teléfono de los participantes del grupo de WhatsApp
 * usando la sesión activa del dueño del grupo (no abre sesión nueva).
 * Los números quedan en data/phones.json (GITIGNORED — no commitar nunca).
 * En DB los teléfonos se siembran con phoneVisible: false por default;
 * solo se muestran cuando el miembro reclama su perfil y lo habilita.
 *
 * Pre-requisitos:
 *   1. Abrir Chrome con remote debugging activo:
 *        /Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome \
 *          --remote-debugging-port=9222 --no-first-run --no-default-browser-check
 *      (Linux: google-chrome --remote-debugging-port=9222)
 *   2. Navegar a https://web.whatsapp.com y escanear el QR si hace falta.
 *   3. Ser admin del grupo para ver los números completos.
 *   4. Tener los binarios de playwright: pnpm exec playwright install chromium
 *
 * Uso:
 *   tsx scripts/scrape-phones.ts
 *
 * El script espera hasta 60 s a que WhatsApp Web cargue.
 * Hace scroll automático en el panel de participantes para capturar todos.
 * Output: data/phones.json
 */

import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const GROUP_NAME = "Crafter Station";
const CDP_URL = "http://localhost:9222";
const OUT_PATH = path.join(process.cwd(), "data", "phones.json");

async function main() {
  console.log(`Conectando a Chrome en ${CDP_URL}...`);
  const browser = await chromium.connectOverCDP(CDP_URL);

  const context = browser.contexts()[0];
  if (!context) {
    throw new Error(
      "No se encontró ningún contexto de browser. Asegurate de abrir Chrome con --remote-debugging-port=9222."
    );
  }

  const page = context.pages()[0] ?? (await context.newPage());

  // Navegar a WhatsApp Web si no está ya cargado
  if (!page.url().includes("web.whatsapp.com")) {
    console.log("Navegando a WhatsApp Web...");
    await page.goto("https://web.whatsapp.com");
  }

  // Esperar a que la UI principal cargue (el panel de búsqueda)
  console.log("Esperando que WhatsApp Web cargue (máx 60 s)...");
  await page.waitForSelector('[data-tab="3"], [aria-label="Search input textbox"]', {
    timeout: 60_000,
  });

  // Buscar y abrir el grupo
  console.log(`Buscando el grupo "${GROUP_NAME}"...`);
  const searchBox = page.locator('[data-tab="3"], [aria-label="Search input textbox"]').first();
  await searchBox.click();
  await searchBox.fill(GROUP_NAME);
  await page.waitForTimeout(1500);

  // Hacer clic en el resultado que coincida con el nombre del grupo
  const groupResult = page
    .locator('[aria-label="Search results."] [role="listitem"]')
    .filter({ hasText: GROUP_NAME })
    .first();
  await groupResult.click();
  await page.waitForTimeout(2000);

  // Abrir el panel de información del grupo
  console.log("Abriendo info del grupo...");
  const headerLocator = page
    .locator('[data-testid="conversation-info-header"], header[data-testid="chatlist-header"]')
    .first();
  await headerLocator.click();
  await page.waitForTimeout(1500);

  // Buscar el botón/link "Ver todos" para los participantes
  console.log('Buscando el botón "Ver todos"...');
  const verTodosBtn = page.locator('span:has-text("Ver todos"), span:has-text("See all")').first();

  if (await verTodosBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
    await verTodosBtn.click();
    await page.waitForTimeout(1500);
  }

  // Extraer participantes haciendo scroll en el panel de miembros
  console.log("Extrayendo participantes con scroll automático...");

  const results: Array<{ name: string; phone: string }> = [];
  const seen = new Set<string>();

  let noNewCount = 0;
  let previousTotal = -1;

  while (noNewCount < 3) {
    // Extraer todos los ítems de participantes visibles actualmente
    const items = await page
      .locator('[data-testid="participant-list-item"], [data-testid="cell-frame-container"]')
      .all();

    for (const item of items) {
      const nameEl = item.locator('[data-testid="cell-frame-title"], ._ao3e').first();
      const subtitleEl = item.locator('[data-testid="cell-frame-secondary"], ._ao3f').first();

      const name = (await nameEl.textContent().catch(() => "")).trim();
      const subtitle = (await subtitleEl.textContent().catch(() => "")).trim();

      if (!name || seen.has(name)) continue;
      seen.add(name);

      // El subtítulo puede contener el número si el contacto está guardado,
      // o el nombre mismo puede ser el número si el contacto no está guardado.
      const phoneRegex = /\+?\d[\d\s\-().]{7,}/;
      let phone = "";

      if (phoneRegex.test(name) && !/[a-zA-Z]{3,}/.test(name)) {
        // El nombre parece ser directamente un número de teléfono
        phone = name.replace(/[^\d+]/g, "");
      } else if (phoneRegex.test(subtitle)) {
        const match = subtitle.match(phoneRegex);
        if (match) phone = match[0].replace(/[^\d+]/g, "");
      }

      results.push({ name, phone });
    }

    if (results.length === previousTotal) {
      noNewCount++;
    } else {
      noNewCount = 0;
      previousTotal = results.length;
      console.log(`  Participantes encontrados hasta ahora: ${results.length}`);
    }

    // Scroll hacia abajo para cargar más participantes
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

  const withPhone = results.filter((r) => r.phone !== "");
  console.log(`\nTotal participantes vistos: ${results.length}`);
  console.log(`Con teléfono extraído: ${withPhone.length}`);

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(results, null, 2));
  console.log(`\nGuardado en ${OUT_PATH}`);
  console.log("RECORDATORIO: phones.json está en .gitignore — no commitar nunca.");

  await browser.close();
}

main().catch((err) => {
  console.error("Error:", (err as Error).message);
  process.exit(1);
});
