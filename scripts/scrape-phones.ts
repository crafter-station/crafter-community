#!/usr/bin/env tsx

/**
 * scrape-phones.ts — script one-time para extraer telefonos de WhatsApp Web
 *
 * Usa Playwright con CDP para conectarse a un Chrome/Chromium ya logueado
 * con la sesion del dueno del grupo. NO ejecutar autonomamente — requiere
 * que el dueno este logueado y sea admin del grupo.
 *
 * Pre-requisitos:
 *   1. Iniciar Chrome con remote debugging habilitado:
 *      google-chrome --remote-debugging-port=9222 --user-data-dir=/tmp/chrome-wa
 *      (macOS: open -a "Google Chrome" --args --remote-debugging-port=9222)
 *   2. Abrir WhatsApp Web (https://web.whatsapp.com) y loguearse con QR
 *   3. Ser admin del grupo "Crafter Station" para ver los numeros
 *
 * Output:
 *   data/phones.json — array de { name, phone } — GITIGNORED, no commitear nunca
 *
 * Uso:
 *   pnpm scrape-phones
 *   pnpm scrape-phones --debug   # logs extra
 */

import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const GROUP_NAME = "Crafter Station";
const OUT_PATH = path.join(process.cwd(), "data", "phones.json");
const CDP_URL = process.env.CDP_URL ?? "http://localhost:9222";
const DEBUG = process.argv.includes("--debug");

function log(...args: unknown[]) {
	console.log("[scrape-phones]", ...args);
}

function debug(...args: unknown[]) {
	if (DEBUG) console.log("[DEBUG]", ...args);
}

interface PhoneEntry {
	name: string;
	phone: string;
}

async function main() {
	log(`Conectando a Chrome en ${CDP_URL}...`);

	let browser: Awaited<ReturnType<typeof chromium.connectOverCDP>>;
	try {
		browser = await chromium.connectOverCDP(CDP_URL);
	} catch {
		console.error(
			`\n[ERROR] No se pudo conectar a Chrome en ${CDP_URL}.\n` +
				"Asegurate de haber iniciado Chrome con:\n" +
				"  google-chrome --remote-debugging-port=9222\n" +
				"o en macOS:\n" +
				'  open -a "Google Chrome" --args --remote-debugging-port=9222\n',
		);
		process.exit(1);
	}

	const context = browser.contexts()[0];
	if (!context) {
		console.error("[ERROR] No se encontro ningun contexto de browser.");
		await browser.close();
		process.exit(1);
	}

	// Usar la primera pagina abierta o abrir una nueva
	let page = context.pages()[0];
	if (!page) {
		page = await context.newPage();
	}

	// Navegar a WhatsApp Web si no esta ahi
	if (!page.url().includes("web.whatsapp.com")) {
		log("Navegando a WhatsApp Web...");
		await page.goto("https://web.whatsapp.com");
		log("Esperando que WhatsApp Web cargue (hasta 60s)...");
		await page.waitForSelector('[data-tab="3"], [aria-label="New chat"]', {
			timeout: 60_000,
		});
	}

	log(`Buscando el grupo "${GROUP_NAME}"...`);

	// Usar el campo de busqueda para encontrar el grupo
	const searchBtn = page
		.locator('[data-tab="3"], [aria-label="Search or start new chat"]')
		.first();
	await searchBtn.click();
	await page.waitForTimeout(500);

	const searchInput = page
		.locator(
			'[data-tab="3"] input, [title="Search input textbox"], input[type="text"]',
		)
		.first();
	await searchInput.fill(GROUP_NAME);
	await page.waitForTimeout(1500);

	// Clic en el resultado del grupo
	const groupResult = page.locator(`[title="${GROUP_NAME}"]`).first();
	await groupResult.waitFor({ timeout: 10_000 });
	await groupResult.click();
	await page.waitForTimeout(1500);

	// Abrir info del grupo (clic en el header)
	log("Abriendo info del grupo...");
	const groupHeader = page
		.locator('[data-testid="conversation-info-header"]')
		.first();
	await groupHeader.click();
	await page.waitForTimeout(1000);

	// Buscar y clic en "Ver todos" para ver todos los participantes
	const verTodosBtn = page.locator("text=Ver todos, text=View all").first();
	try {
		await verTodosBtn.waitFor({ timeout: 5_000 });
		await verTodosBtn.click();
		await page.waitForTimeout(1000);
	} catch {
		debug("No se encontro boton 'Ver todos', continuando con lista visible...");
	}

	log("Extrayendo participantes...");
	const results: PhoneEntry[] = [];
	const seenNames = new Set<string>();

	// Scroll y extraccion de participantes hasta que la lista se estabilice
	let lastCount = -1;
	let stableRounds = 0;

	while (stableRounds < 3) {
		// Obtener todos los participantes visibles actualmente
		const participantElements = await page
			.locator(
				'[data-testid="participant-list-item"], [data-testid="cell-frame-container"]',
			)
			.all();

		debug(`Participantes visibles en DOM: ${participantElements.length}`);

		for (const el of participantElements) {
			try {
				const nameEl = el
					.locator('[data-testid="cell-frame-title"], .copyable-text')
					.first();
				const name = (await nameEl.textContent())?.trim();
				if (!name || seenNames.has(name)) continue;
				seenNames.add(name);

				// Clic en participante para ver su info (incluye el telefono si es contacto guardado)
				await el.click();
				await page.waitForTimeout(600);

				// El numero aparece en el subtitulo de info del contacto con formato +XX XXX...
				const phonePattern = /^\+\d[\d\s()-]{8,17}$/;
				const allText = await page
					.locator('[data-testid="contact-info-subtitle"], .copyable-text')
					.allTextContents();
				const phone = allText.find((t) => phonePattern.test(t.trim()))?.trim();

				if (phone) {
					results.push({ name, phone });
					debug(`  ${name} -> ${phone}`);
				} else {
					debug(`  ${name} -> (sin numero visible)`);
				}

				// Volver al panel de participantes
				const backBtn = page
					.locator('[data-testid="back-btn"], [aria-label="Back"]')
					.first();
				await backBtn.click().catch(() => {});
				await page.waitForTimeout(400);
			} catch (err) {
				debug(`Error procesando participante: ${err}`);
			}
		}

		if (participantElements.length === lastCount) {
			stableRounds++;
		} else {
			stableRounds = 0;
			lastCount = participantElements.length;
		}

		// Scroll hacia abajo para cargar mas participantes
		await page
			.locator('[data-testid="participant-list-item"]')
			.last()
			.scrollIntoViewIfNeeded()
			.catch(() => {});
		await page.waitForTimeout(800);
	}

	await browser.close();

	// Guardar resultados — GITIGNORED, nunca commitear
	fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
	fs.writeFileSync(OUT_PATH, JSON.stringify(results, null, 2), "utf-8");

	log(`Extraidos ${results.length} telefonos -> ${OUT_PATH}`);
	log("Ejecuta 'pnpm seed' para cargarlos en la DB con phoneVisible: false");
}

main().catch((err) => {
	console.error("[ERROR FATAL]", err);
	process.exit(1);
});
