import { createServer } from 'node:http';
import process from 'node:process';
import { handler } from './build/handler.js';

/*
 * Behind a proxy, adapter-node reads the origin from the headers named by PROTOCOL_HEADER and
 * HOST_HEADER, and it assumes https when the protocol header is missing. Requests that reach the
 * server directly over plain HTTP have neither header, so they get `http` here to keep their
 * real origin, which SvelteKit's form check compares with the browser's Origin header.
 */
const protocolHeader = process.env.PROTOCOL_HEADER?.toLowerCase();

const server = createServer((req, res) => {
	if (protocolHeader) {
		req.headers[protocolHeader] ??= 'http';
	}
	handler(req, res);
});

server.listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? '0.0.0.0', () => {
	console.log('Listening on', server.address());
});

process.once('SIGTERM', () => {
	server.close();
	server.closeIdleConnections();
});
