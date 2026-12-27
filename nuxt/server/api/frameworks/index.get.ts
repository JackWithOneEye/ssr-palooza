export default defineEventHandler((event) => getFrameworks(filterQuery(getQuery(event))));
