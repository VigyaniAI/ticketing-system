import { FastifyRequest, FastifyReply } from 'fastify';
import { Ticket, TicketStatus, TicketPriority } from '../models/ticket.model.js';

export const createTicket = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
        const ticketData = request.body as any;
        const ticket = new Ticket({
            ...ticketData,
            status: TicketStatus.OPEN,
        });
        await ticket.save();
        return reply.status(201).send(ticket);
    } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
    }
};

export const getTickets = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
        const { status, priority, tenant_id, category, tags, search } = request.query as any;
        const query: any = { deleted_at: null };
        if (status) query.status = status;
        if (priority) query.priority = priority;
        if (tenant_id) query.tenant_id = tenant_id;
        if (category) query.category = category;
        if (tags) {
            const tagArray = Array.isArray(tags) ? tags : [tags];
            query.tags = { $all: tagArray };
        }
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { ticket_number: { $regex: search, $options: 'i' } },
            ];
        }
        const tickets = await Ticket.find(query).sort({ created_at: -1 });
        return reply.send(tickets);
    } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
    }
};

export const getTicketById = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
        const { id } = request.params as { id: string };
        const ticket = await Ticket.findOne({ _id: id, deleted_at: null });
        if (!ticket) {
            return reply.status(404).send({ error: 'Ticket not found' });
        }
        return reply.send(ticket);
    } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
    }
};

export const updateTicket = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
        const { id } = request.params as { id: string };
        const updates = request.body as any;
        const ticket = await Ticket.findOne({ _id: id, deleted_at: null });
        if (!ticket) {
            return reply.status(404).send({ error: 'Ticket not found' });
        }
        if (updates.status === TicketStatus.RESOLVED && ticket.status !== TicketStatus.RESOLVED) {
            updates.resolved_at = new Date();
        } else if (updates.status === TicketStatus.CLOSED && ticket.status !== TicketStatus.CLOSED) {
            updates.closed_at = new Date();
        }
        Object.assign(ticket, updates);
        await ticket.save();
        return reply.send(ticket);
    } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
    }
};

export const deleteTicket = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
        const { id } = request.params as { id: string };
        const ticket = await Ticket.findOne({ _id: id, deleted_at: null });
        if (!ticket) {
            return reply.status(404).send({ error: 'Ticket not found' });
        }
        ticket.deleted_at = new Date();
        await ticket.save();
        return reply.status(204).send();
    } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
    }
};
