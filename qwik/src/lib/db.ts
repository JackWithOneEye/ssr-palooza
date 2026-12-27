import { parseId } from "./params";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { boolean, pgTable, serial, text } from "drizzle-orm/pg-core";
import type { RequestEventLoader } from "@qwik.dev/router";
import { and, eq, sql, type SQL, type SQLWrapper } from "drizzle-orm";

const frameworks = pgTable("frameworks", {
  id: serial("id").primaryKey().notNull(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  isPoop: boolean("ispoop").notNull(),
});

export type Framework = typeof frameworks.$inferSelect;
export type FrameworkInput = typeof frameworks.$inferInsert;

export type FrameworksQueryParams = {
  orderBy: "id" | "name";
  filter: Partial<{
    name: string;
    description: string;
    isPoop: boolean;
  }>;
};

const contains = (column: SQLWrapper, value: string) =>
  sql`strpos(lower(${column}), lower(${value})) > 0`;

class Database {
  private db = drizzle(
    postgres(
      process.env.DATABASE_URL ??
        "postgres://admin:admin@127.0.0.1:5432/palooza",
    ),
  );

  async createFramework(framework: FrameworkInput) {
    const [created] = await this.db
      .insert(frameworks)
      .values(framework)
      .returning();
    return created;
  }

  async deleteFramework(id: number) {
    const [deleted] = await this.db
      .delete(frameworks)
      .where(eq(frameworks.id, id))
      .returning();
    return deleted as Framework | undefined;
  }

  async getFrameworks({ orderBy, filter }: FrameworksQueryParams) {
    const filters: SQL[] = [];
    if (filter.name) {
      filters.push(contains(frameworks.name, filter.name));
    }
    if (filter.description) {
      filters.push(contains(frameworks.description, filter.description));
    }
    if (filter.isPoop !== undefined) {
      filters.push(eq(frameworks.isPoop, filter.isPoop));
    }
    return this.db
      .select()
      .from(frameworks)
      .where(and(...filters))
      .orderBy(
        ...(orderBy === "id"
          ? [frameworks.id]
          : [sql`lower(${frameworks.name})`, frameworks.id]),
      );
  }

  async getFramework(id: number) {
    const [found] = await this.db
      .select()
      .from(frameworks)
      .where(eq(frameworks.id, id));
    return found as Framework | undefined;
  }

  async updateFramework(id: number, framework: FrameworkInput) {
    const [updated] = await this.db
      .update(frameworks)
      .set(framework)
      .where(eq(frameworks.id, id))
      .returning();
    return updated as Framework | undefined;
  }
}

const database = new Database();

export default database;

export async function findFramework({ params, status }: RequestEventLoader) {
  const id = parseId(params.id);
  const framework = id ? await database.getFramework(id) : undefined;
  if (!framework) {
    status(404);
  }
  return framework ?? null;
}
