import "server-only";
import postgres from "postgres";
import { cache } from "react";

export type Framework = {
  id: number;
  name: string;
  description: string;
  isPoop: boolean;
};

export type FrameworkInput = Omit<Framework, "id">;

export type FrameworksQuery = {
  orderBy: "id" | "name";
  name?: string;
  description?: string;
  isPoop?: boolean;
};

const sql = postgres(
  process.env.DATABASE_URL ?? "postgres://admin:admin@127.0.0.1:5432/palooza",
);

const columns = sql`id, name, description, ispoop AS "isPoop"`;

export function getFrameworks({ orderBy, name, description, isPoop }: FrameworksQuery) {
  return sql<Framework[]>`
    SELECT ${columns} FROM frameworks
    WHERE true
    ${name ? sql`AND strpos(lower(name), lower(${name})) > 0` : sql``}
    ${description ? sql`AND strpos(lower(description), lower(${description})) > 0` : sql``}
    ${isPoop === undefined ? sql`` : sql`AND ispoop = ${isPoop}`}
    ORDER BY ${orderBy === "id" ? sql`id` : sql`lower(name), id`}`;
}

export const getFramework = cache(async (id: number) => {
  const [framework] = await sql<Framework[]>`SELECT ${columns} FROM frameworks WHERE id = ${id}`;
  return framework;
});

export async function createFramework({ name, description, isPoop }: FrameworkInput) {
  const [{ id }] = await sql<{ id: number }[]>`
    INSERT INTO frameworks (name, description, ispoop)
    VALUES (${name}, ${description}, ${isPoop})
    RETURNING id`;
  return id;
}

export async function updateFramework(id: number, { name, description, isPoop }: FrameworkInput) {
  await sql`
    UPDATE frameworks SET name = ${name}, description = ${description}, ispoop = ${isPoop}
    WHERE id = ${id}`;
}

export async function deleteFramework(id: number) {
  await sql`DELETE FROM frameworks WHERE id = ${id}`;
}
