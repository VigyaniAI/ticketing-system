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

// Register CORS plugin - handles all preflight requests automatically
await app.register(fastifyCors, {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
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

// Register routes
app.register(ticketRoutes, { prefix: '/api/tickets' });

app.get('/api/tickets/health', async () => {
    return { status: 'OK' };
});

export default app;
