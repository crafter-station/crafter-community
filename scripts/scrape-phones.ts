/**
 * scrape-phones.ts — DOCUMENTADO, NO EJECUTAR AUTÓNOMAMENTE
 *
 * Script one-time para extraer números de teléfono de WhatsApp Web
 * usando la sesión del dueño del grupo.
 *
 * Pre-requisitos:
 *   1. Tener WhatsApp Web abierto y logueado en Chrome/Chromium
 *   2. Ser admin del grupo para ver los números
 *   3. pnpm add -D playwright @playwright/test
 *   4. Completar MEMBER_NAMES_LIST con los nombres del grupo
 *
 * Este script usa un browser existente (no abre uno nuevo)
 * para respetar la sesión activa de WhatsApp Web.
 *
 * Output: data/phones.json (GITIGNORED - no commitar nunca)
 *
 * Uso:
 *   pnpm playwright install chromium
 *   tsx scripts/scrape-phones.ts
 */

// import { chromium } from "playwright";
// import fs from "node:fs";
// import path from "node:path";
//
// const GROUP_NAME = "Crafter Station";
// const OUT_PATH = path.join(process.cwd(), "data", "phones.json");
//
// async function main() {
//   // Conectar a Chrome con remote debugging activo
//   // Iniciar Chrome con: google-chrome --remote-debugging-port=9222
//   const browser = await chromium.connectOverCDP("http://localhost:9222");
//   const context = browser.contexts()[0];
//   const page = context.pages()[0];
//
//   // Navegar a WhatsApp Web si no está abierto
//   if (!page.url().includes("web.whatsapp.com")) {
//     await page.goto("https://web.whatsapp.com");
//     console.log("Esperando que WhatsApp Web cargue...");
//     await page.waitForSelector('[data-tab="3"]', { timeout: 60000 });
//   }
//
//   // Abrir el grupo
//   await page.click(`text=${GROUP_NAME}`);
//   await page.waitForTimeout(2000);
//
//   // Abrir info del grupo
//   await page.click('[data-testid="conversation-info-header"]');
//   await page.waitForTimeout(1000);
//
//   // Ver participantes
//   await page.click('text=Ver todos');
//   await page.waitForTimeout(1000);
//
//   const results: Array<{ name: string; phone: string }> = [];
//
//   // Scroll y extraer participantes
//   // ... implementación específica según versión de WhatsApp Web
//
//   fs.writeFileSync(OUT_PATH, JSON.stringify(results, null, 2));
//   console.log(`Extraídos ${results.length} teléfonos → ${OUT_PATH}`);
//
//   await browser.close();
// }
//
// main().catch(console.error);

console.log("Este script es solo documentación. Ver comentarios para implementar.");
console.log("Los números sembrados en DB quedan phoneVisible: false por default.");
console.log("Solo se muestran cuando el miembro reclama su perfil y lo habilita.");
