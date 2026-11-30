// Business logic and data: no Express here.
// The data now lives in the SQLite database, and every function sends SQL.

import { rows, run } from "../db.js";
import { randomUUID } from "crypto";

// Returns every assignment, ordered by due date
export async function list() {
  return await rows(
    "SELECT * FROM Assignment ORDER BY dueDate"
  );
}

// Returns one assignment by ID, or null if it doesn't exist
export async function get(id) {
  const [assignment] = await rows(
    "SELECT * FROM Assignment WHERE id = ?",
    id
  );

  return assignment ?? null;
}

// Validate assignment fields
export function validate(body) {
  const problems = [];

  const { name, dueDate } = body ?? {};

  if (
    typeof name !== "string" ||
    name.trim() === ""
  ) {
    problems.push("A valid assignment name is required");
  }

  if (typeof dueDate !== "string") {
    problems.push("A valid due date is required");
  } else {
    // Check YYYY-MM-DD format and actual calendar date
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
      problems.push("Due date must use YYYY-MM-DD format");
    } else {
      const date = new Date(`${dueDate}T00:00:00.000Z`);

      if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== dueDate
      ) {
        problems.push("Due date must be a valid calendar date");
      }
    }
  }

  return problems;
}

// Creates an assignment and returns it with its new ID
export async function create({ name, dueDate }) {
  const id = randomUUID();

  const [assignment] = await rows(
    `INSERT INTO Assignment (id, name, dueDate)
     VALUES (?, ?, ?)
     RETURNING *`,
    id,
    name.trim(),
    dueDate
  );

  return assignment;
}

// Updates an assignment and returns it,
// or null if the assignment doesn't exist
export async function update(id, { name, dueDate }) {
  const [assignment] = await rows(
    `UPDATE Assignment
     SET name = ?, dueDate = ?
     WHERE id = ?
     RETURNING *`,
    name.trim(),
    dueDate,
    id
  );

  return assignment ?? null;
}

// Deletes an assignment and returns true or false
export async function remove(id) {
  const changed = await run(
    "DELETE FROM Assignment WHERE id = ?",
    id
  );

  return changed > 0;
}