import { FastifyInstance } from 'fastify';
import {
    createTicket,
    getTickets,
    getTicketById,
    updateTicket,
    deleteTicket,
} from '../controllers/ticket.controller.js';

const ticketSchema = {
    type: 'object',
    properties: {
        _id: { type: 'string' },
        ticket_number: { type: 'string' },
        created_by: { type: 'string' },
        assigned_to: { type: 'string', nullable: true },
        tenant_id: { type: 'string' },
        title: { type: 'string' },
        description: { type: 'string' },
        category: { type: 'string' },
        tags: { type: 'array', items: { type: 'string' } },
        status: { type: 'string', enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] },
        priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
        due_at: { type: 'string', format: 'date-time' },
        resolved_at: { type: 'string', format: 'date-time', nullable: true },
        closed_at: { type: 'string', format: 'date-time', nullable: true },
        created_at: { type: 'string', format: 'date-time' },
        updated_at: { type: 'string', format: 'date-time' },
    },
};

export default async function ticketRoutes(fastify: FastifyInstance) {
    fastify.get('/', {
        schema: {
            description: 'List tickets with filters',
            tags: ['Tickets'],
            querystring: {
                type: 'object',
                properties: {
                    status: { type: 'string' },
                    priority: { type: 'string' },
                    tenant_id: { type: 'string' },
                    category: { type: 'string' },
                    tags: { type: 'string' },
                    search: { type: 'string' },
                },
            },
            response: {
                200: {
                    type: 'array',
                    items: ticketSchema,
                },
            },
        },
    }, getTickets);

    fastify.post('/', {
        schema: {
            description: 'Create a new ticket',
            tags: ['Tickets'],
            body: {
                type: 'object',
                required: ['created_by', 'tenant_id', 'title', 'description', 'category', 'due_at'],
                properties: {
                    created_by: { type: 'string' },
                    tenant_id: { type: 'string' },
                    title: { type: 'string' },
                    description: { type: 'string' },
                    category: { type: 'string' },
                    priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
                    tags: { type: 'array', items: { type: 'string' } },
                    due_at: { type: 'string', format: 'date-time' },
                },
            },
            response: {
                201: ticketSchema,
            },
        },
    }, createTicket);

    fastify.get('/:id', {
        schema: {
            description: 'Get ticket by ID',
            tags: ['Tickets'],
            params: {
                type: 'object',
                properties: {
                    id: { type: 'string' },
                },
            },
            response: {
                200: ticketSchema,
                404: { type: 'object', properties: { error: { type: 'string' } } },
            },
        },
    }, getTicketById);

    fastify.patch('/:id', {
        schema: {
            description: 'Update ticket',
            tags: ['Tickets'],
            params: {
                type: 'object',
                properties: {
                    id: { type: 'string' },
                },
            },
            body: {
                type: 'object',
                properties: {
                    assigned_to: { type: 'string', nullable: true },
                    title: { type: 'string' },
                    description: { type: 'string' },
                    status: { type: 'string', enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] },
                    priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
                    tags: { type: 'array', items: { type: 'string' } },
                },
            },
            response: {
                200: ticketSchema,
                404: { type: 'object', properties: { error: { type: 'string' } } },
            },
        },
    }, updateTicket);

    fastify.delete('/:id', {
        schema: {
            description: 'Soft delete a ticket',
            tags: ['Tickets'],
            params: {
                type: 'object',
                properties: {
                    id: { type: 'string' },
                },
            },
            response: {
                204: { type: 'null', description: 'No Content' },
                404: { type: 'object', properties: { error: { type: 'string' } } },
            },
        },
    }, deleteTicket);
}
