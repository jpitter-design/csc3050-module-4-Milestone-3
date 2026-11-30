// The one database connection for the whole server; every other file imports rows() and run() from here.
// It uses node:sqlite, which is built into Node.js 22.13 and later, so there is nothing to install.
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import {readFileSync} from "node:fs";
// The database is one file, dev.db, in this folder (next to db.js); SQLite creates it the first time

export const db = new DatabaseSync(fileURLToPath(new URL("./dev.db", import.meta.url)));

// Runs ONE statement that returns rows (a SELECT, or a statement ending in RETURNING), and returns them as an array.
// Each ? in the SQL is replaced by the next value, which SQLite receives separately from the SQL.
const schema = readFileSync(fileURLToPath(new URL("./schema.sql", import.meta.url)), "utf-8");
db.exec(schema);
export async function rows(sql, ...values) {
  return db.prepare(sql).all(...values).map(row => ({ ...row }));   // { ...row } makes each row a plain object
}

// Runs ONE INSERT, UPDATE, or DELETE, and returns how many rows it changed

export async function run(sql, ...values) {
  return Number(db.prepare(sql).run(...values).changes);
}