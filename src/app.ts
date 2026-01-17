import fastify, { FastifyRequest, FastifyReply } from 'fastify';
import fastifyCors from '@fastify/cors';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import ticketRoutes from './routes/tickets.js';

const app = fastify({
    logger: {
        transport: {
            target: 'pino-pretty',
        },
    },
});

// Add CORS headers to all responses
app.addHook('onSend', async (request: FastifyRequest, reply: FastifyReply) => {
    reply.header('Access-Control-Allow-Origin', '*');
    reply.header('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS,HEAD');
    reply.header('Access-Control-Allow-Headers', 'Content-Type,Authorization,Accept');
});

// Register Swagger
await app.register(fastifySwagger, {
    openapi: {
        info: {
            title: 'Ticketing System API',
            description: 'API documentation for the Ticketing System',
            version: '1.0.0',
        },
        servers: [
            {
                url: 'http://0.0.0.0:3000',
            },
        ],
    },
});

await app.register(fastifySwaggerUi, {
    routePrefix: '/api/tickets/docs',
    uiConfig: {
        docExpansion: 'list',
        deepLinking: false,
    },
});

// Global OPTIONS handler for CORS preflight (must be before routes)
app.options('/api/tickets/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    reply.header('Access-Control-Allow-Origin', '*');
    reply.header('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS,HEAD');
    reply.header('Access-Control-Allow-Headers', 'Content-Type,Authorization,Accept');
    reply.header('Access-Control-Max-Age', '86400');
    return reply.code(204).send();
});

// Register routes
app.register(ticketRoutes, { prefix: '/api/tickets' });

app.get('/api/tickets/health', async () => {
    return { status: 'OK' };
});

export default app;
