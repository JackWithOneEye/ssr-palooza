import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import { integer, text, sqliteTable } from 'drizzle-orm/sqlite-core';
import { and, eq, ilike } from 'drizzle-orm';

const frameworks = sqliteTable('frameworks', {
    id: integer().primaryKey({ autoIncrement: true }),
    name: text('name').notNull(),
    description: text('description').notNull(),
    isPoop: integer('ispoop', { mode: 'boolean' }).notNull()
});

/**
 * @typedef {typeof frameworks.$inferSelect} Framework
 */

/**
 * @typedef {Partial<{
 *     orderBy: 'id' | 'name';
 *     filter: Partial<{
 *         name: string
 *         description: string;
 *         isPoop: boolean;
 *     }>
 * }>} FrameworksQueryParams
 */

class Database {
    constructor() {
        const client = createClient({ url: 'file:../test.db' });
        this.db = drizzle(client);
    }

    /**
     * 
     * @param {typeof frameworks.$inferInsert} framework 
     * @returns {Promise<Framework>}
     */
    async createFramework(framework) {
        const returning = await this.db.insert(frameworks).values(framework).returning();
        return returning[0];
    }

    /** 
     * @param {number} id
     * @returns {Promise<Framework | undefined>}
     */
    async deleteFramework(id) {
        const returning = await this.db.delete(frameworks).where(eq(frameworks.id, id)).returning();
        return returning[0]
    }

    /**
     * 
     * @param {number} id 
     * @returns {Promise<Framework | undefined>}
     */
    async getFramework(id) {
        const found = await this.db.select().from(frameworks).where(eq(frameworks.id, id));
        return found[0];
    }

    /**
     * 
     * @param {FrameworksQueryParams} query 
     * @returns {Promise<Framework[]>}
     */
    async getFrameworks({ orderBy = 'name', filter = {} }) {
        const filters = [];
        if (filter.name) {
            filters.push(ilike(frameworks.name, `%${filter.name}%`))
        }
        if (filter.description) {
            filters.push(ilike(frameworks.description, `%${filter.description}%`))
        }
        if (typeof filter.isPoop === 'boolean') {
            filters.push(eq(frameworks.isPoop, filter.isPoop))
        }

        return this.db.select().from(frameworks).orderBy(frameworks[orderBy]).where(and(...filters));
    }

    /**
     * 
     * @param {number} id 
     * @param {typeof frameworks.$inferInsert} framework 
     * @returns {Promise<Framework | undefined>}
     */
    async updateFramework(id, framework) {
        const returning = await this.db.update(frameworks).set(framework).where(eq(frameworks.id, id)).returning();
        return returning[0];
    }
}

const database = new Database();

export default database;