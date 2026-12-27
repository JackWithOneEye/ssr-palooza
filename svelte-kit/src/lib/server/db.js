import { DATABASE_URL } from '$app/env/private';
import { and, asc, eq, sql } from 'drizzle-orm';
import { boolean, pgTable, serial, text } from 'drizzle-orm/pg-core';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

const frameworks = pgTable('frameworks', {
	id: serial('id').primaryKey(),
	name: text('name').notNull(),
	description: text('description').notNull(),
	isPoop: boolean('ispoop').notNull()
});

/** @typedef {typeof frameworks.$inferSelect} Framework */
/** @typedef {typeof frameworks.$inferInsert} NewFramework */

/**
 * @typedef {{
 *     orderBy: 'id' | 'name';
 *     name: string;
 *     description: string;
 *     isPoop: boolean | undefined;
 * }} FrameworksQuery
 */

const db = drizzle(postgres(DATABASE_URL));

/**
 * Reads an ID from the URL: digits only, and within the range of a Postgres `integer`.
 * @param {string | null | undefined} value
 */
export function parseId(value) {
	const id = value && /^\d+$/.test(value) ? Number(value) : 0;
	return id >= 1 && id <= 2147483647 ? id : undefined;
}

/** @param {import('drizzle-orm/pg-core').PgColumn} column @param {string} value */
const contains = (column, value) => sql`strpos(lower(${column}), lower(${value})) > 0`;

/** @param {FrameworksQuery} query */
export function getFrameworks({ orderBy, name, description, isPoop }) {
	return db
		.select()
		.from(frameworks)
		.where(
			and(
				name ? contains(frameworks.name, name) : undefined,
				description ? contains(frameworks.description, description) : undefined,
				isPoop === undefined ? undefined : eq(frameworks.isPoop, isPoop)
			)
		)
		.orderBy(
			...(orderBy === 'id' ? [] : [asc(sql`lower(${frameworks.name})`)]),
			asc(frameworks.id)
		);
}

/** @param {number} id @returns {Promise<Framework | undefined>} */
export async function getFramework(id) {
	const [found] = await db.select().from(frameworks).where(eq(frameworks.id, id));
	return found;
}

/** @param {NewFramework} framework */
export async function createFramework(framework) {
	const [created] = await db.insert(frameworks).values(framework).returning();
	return created;
}

/** @param {number} id @param {NewFramework} framework @returns {Promise<Framework | undefined>} */
export async function updateFramework(id, framework) {
	const [updated] = await db
		.update(frameworks)
		.set(framework)
		.where(eq(frameworks.id, id))
		.returning();
	return updated;
}

/** @param {number} id */
export async function deleteFramework(id) {
	await db.delete(frameworks).where(eq(frameworks.id, id));
}
