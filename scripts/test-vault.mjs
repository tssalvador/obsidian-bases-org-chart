// Links the plugin build into the test vault, so `test-vault/` can be opened
// in Obsidian as its own vault. Run after `npm run build` (or while `npm run dev`
// is running); symlinked files pick up every later build.
import { copyFileSync, existsSync, lstatSync, mkdirSync, rmSync, symlinkSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const pluginDir = join(root, "test-vault", ".obsidian", "plugins", "bases-org-chart");
const files = ["main.js", "manifest.json", "styles.css"];

const missing = files.filter((f) => !existsSync(join(root, f)));
if (missing.length > 0) {
	console.error(`Missing ${missing.join(", ")}. Run "npm run build" first.`);
	process.exit(1);
}

mkdirSync(pluginDir, { recursive: true });

let copied = false;
for (const file of files) {
	const target = join(pluginDir, file);
	if (existsSync(target) || isLink(target)) rmSync(target);
	try {
		symlinkSync(relative(pluginDir, join(root, file)), target);
	} catch {
		// Symlinks can need extra rights (e.g. Windows without Developer Mode).
		copyFileSync(join(root, file), target);
		copied = true;
	}
}

console.log(`Linked ${files.join(", ")} into ${relative(root, pluginDir)}.`);
if (copied) {
	console.log("Symlinks weren't allowed here, so the files were copied: run this again after each build.");
}
console.log('Open the "test-vault" folder in Obsidian as a vault and turn on community plugins.');

function isLink(path) {
	try {
		return lstatSync(path).isSymbolicLink();
	} catch {
		return false;
	}
}
