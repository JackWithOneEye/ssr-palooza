import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	DATABASE_URL: {
		description: 'Postgres connection string',
		schema: (value) => value || 'postgres://admin:admin@127.0.0.1:5432/palooza'
	}
});
