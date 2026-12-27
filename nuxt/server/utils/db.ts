import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { type AnyPgColumn, boolean, pgTable, serial, text } from 'drizzle-orm/pg-core';
import { and, eq, sql } from 'drizzle-orm';
import type { FrameworkInput, FrameworksQuery } from '#shared/types/framework';

const frameworks = pgTable('frameworks', {
    id: serial('id').primaryKey().notNull(),
    name: text('name').notNull(),
    description: text('description').notNull(),
    isPoop: boolean('ispoop').notNull()
});

const db = drizzle(postgres(process.env.DATABASE_URL ?? 'postgres://admin:admin@127.0.0.1:5432/palooza'));

const contains = (column: AnyPgColumn, value: string) =>
    sql`strpos(lower(${column}), lower(${value})) > 0`;

export async function getFrameworks({ orderBy, name, description, isPoop }: FrameworksQuery) {
    const filters = [];
    if (name) filters.push(contains(frameworks.name, name));
    if (description) filters.push(contains(frameworks.description, description));
    if (isPoop === 'true' || isPoop === 'false') filters.push(eq(frameworks.isPoop, isPoop === 'true'));

    return db.select().from(frameworks)
        .where(and(...filters))
        .orderBy(...(orderBy === 'id' ? [frameworks.id] : [sql`lower(${frameworks.name})`, frameworks.id]));
}

export async function getFramework(id: number) {
    const [found] = await db.select().from(frameworks).where(eq(frameworks.id, id));
    return found;
}

export async function createFramework(framework: FrameworkInput) {
    const [created] = await db.insert(frameworks).values(framework).returning();
    return created!;
}

export async function updateFramework(id: number, framework: FrameworkInput) {
    const [updated] = await db.update(frameworks).set(framework).where(eq(frameworks.id, id)).returning();
    return updated;
}

export async function deleteFramework(id: number) {
    await db.delete(frameworks).where(eq(frameworks.id, id));
}
