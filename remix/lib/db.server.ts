import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { boolean, pgTable, serial, text } from "drizzle-orm/pg-core";
import { and, eq, sql, type Column } from "drizzle-orm";

const frameworks = pgTable("frameworks", {
  id: serial("id").primaryKey().notNull(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  isPoop: boolean("ispoop").notNull(),
});

export type Framework = typeof frameworks.$inferSelect;
export type FrameworkValues = Omit<Framework, "id">;

const contains = (column: Column, value: string) =>
  sql`strpos(lower(${column}), lower(${value})) > 0`;

class Database {
  private db = drizzle(
    postgres(process.env.DATABASE_URL ?? "postgres://admin:admin@127.0.0.1:5432/palooza"),
  );

  async createFramework(framework: FrameworkValues) {
    const [created] = await this.db.insert(frameworks).values(framework).returning();
    return created;
  }

  async deleteFramework(id: number) {
    await this.db.delete(frameworks).where(eq(frameworks.id, id));
  }

  /** Reads `orderBy`, `name`, `description` and `isPoop` from the query string and ignores anything else. */
  async getFrameworks(query: URLSearchParams) {
    const name = query.get("name");
    const description = query.get("description");
    const isPoop = query.get("isPoop");
    const filters = [
      name ? contains(frameworks.name, name) : undefined,
      description ? contains(frameworks.description, description) : undefined,
      isPoop === "true" || isPoop === "false" ? eq(frameworks.isPoop, isPoop === "true") : undefined,
    ];
    const order =
      query.get("orderBy") === "id" ? [frameworks.id] : [sql`lower(${frameworks.name})`, frameworks.id];
    return this.db.select().from(frameworks).where(and(...filters)).orderBy(...order);
  }

  async getFramework(id: number) {
    const [found] = await this.db.select().from(frameworks).where(eq(frameworks.id, id));
    return found as Framework | undefined;
  }

  async updateFramework(id: number, framework: FrameworkValues) {
    const [updated] = await this.db.update(frameworks).set(framework).where(eq(frameworks.id, id)).returning();
    return updated as Framework | undefined;
  }
}

const database = new Database();

export default database;

/** The trimmed fields of a create or edit form, or `null` when a text field is blank. */
export function readFramework(form: FormData): FrameworkValues | null {
  const text = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const values = { name: text("name"), description: text("description"), isPoop: form.has("isPoop") };
  return values.name && values.description ? values : null;
}
