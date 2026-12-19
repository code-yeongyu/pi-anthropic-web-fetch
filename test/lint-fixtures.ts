import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

// Run only from `check`: npm consumers can still run the extension tests without Bun.
// Feed source to the native tools, never execute it or put invalid TS in the project.
function lint(input: string, filename = "src/fixture.ts") {
	return spawnSync(
		"bun",
		[
			"lint",
			"--no-script",
			"--type-aware",
			"--deny-warnings",
			"--no-color",
			"--format",
			"unix",
			"--stdin",
			"--stdin-filename",
			filename,
		],
		{ input, encoding: "utf8" },
	);
}

const rejected: [string, string, string?][] = [
	["typescript(no-explicit-any)", "export type Unsafe = any;"],
	["typescript(no-non-null-assertion)", "export const read = (x?: number) => x!;"],
	["typescript(consistent-type-imports)", 'import { Stats } from "fs"; export type FileInfo = Stats;'],
	["eslint(prefer-const)", "export let unchanged = 1;"],
	["typescript(ban-ts-comment)", "// @ts-ignore\nexport const count = 1;"],
	["typescript(ban-ts-comment)", "// @ts-expect-error: intentional\nexport const count: number = false;"],
	["eslint(eqeqeq)", "export const isZero = (n: number) => n == 0;"],
	["eslint(no-var)", "export var count = 1;"],
	["eslint(no-empty)", "export function check(ok: boolean) { if (ok) {} }"],
	["eslint(no-param-reassign)", "export function reset(n: number) { n = 0; return n; }"],
	["eslint(no-self-compare)", "export const compare = (n: number) => n === n;"],
	["eslint(no-prototype-builtins)", 'export const has = (o: object) => o.hasOwnProperty("key");'],
	["eslint(array-callback-return)", "export const result = [1].map(n => { console.log(n); });"],
	["eslint(no-regex-spaces)", "export const pattern = /a  b/;"],
	["eslint(no-restricted-syntax)", 'let n; n = 1; n = "a"; console.log(n);'],
	["eslint(no-restricted-syntax)", "export let x = 0; export const y = Math.max((x = 42), 1);"],
	["eslint(no-unused-vars)", "const unused = 42;"],
	["unicorn(no-array-for-each)", "[1].forEach(n => console.log(n));"],
	["eslint(no-debugger)", "debugger;", "vitest.config.ts"],
	["typescript(no-floating-promises)", "Promise.resolve(1);"],
	["typescript(no-unnecessary-type-assertion)", "export const read = (o: object) => o as object;"],
	["vitest(no-focused-tests)", 'import { it } from "vitest"; it.only("focused", () => {});', "test/fixture.test.ts"],
	["vitest(no-disabled-tests)", 'import { it } from "vitest"; it.skip("skipped", () => {});', "test/fixture.test.ts"],
];

for (const [rule, input, filename] of rejected) {
	const { status, stdout, stderr } = lint(input, filename);
	assert.equal(status, 1, `${rule} should fail: ${stdout}${stderr}`);
	assert.ok(stdout.includes(`[Error/${rule}]`), `Missing ${rule}: ${stdout}${stderr}`);
}

// Preserve the four explicit exceptions from the original lint config.
const allowed = [
	'import { readFile } from "fs"; export { readFile };',
	'export const read = (o: Record<string, number>) => o["field"];',
	"export const pattern = /\\x1f/;",
	"export interface Marker {}",
];
const result = lint(allowed.join("\n"));
assert.equal(result.status, 0, result.stdout + result.stderr);

function format(input: string) {
	return spawnSync("bun", ["fmt", "--no-script", "--stdin-filepath", "src/fixture.ts"], { input, encoding: "utf8" });
}

const formatted = format('import {z} from "z";\nimport {a} from "a";\nexport function run(){return [z,a]}');
assert.equal(formatted.status, 0, formatted.stderr);
assert.equal(
	formatted.stdout,
	'import { a } from "a";\nimport { z } from "z";\nexport function run() {\n\treturn [z, a];\n}\n',
);
assert.equal(format("export const broken = ;").status, 2);
console.log(`Bun fixtures passed: ${rejected.length} rejected, ${allowed.length} allowed, 2 format checks`);
