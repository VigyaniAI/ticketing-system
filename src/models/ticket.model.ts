import mongoose, { Schema, Document, Model } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export enum TicketStatus {
    OPEN = 'OPEN',
    IN_PROGRESS = 'IN_PROGRESS',
    RESOLVED = 'RESOLVED',
    CLOSED = 'CLOSED',
}

export enum TicketPriority {
    LOW = 'LOW',
    MEDIUM = 'MEDIUM',
    HIGH = 'HIGH',
    CRITICAL = 'CRITICAL',
}

export interface ITicket extends Document {
    ticket_number: string;
    created_by: string; // Keeping as string (UUID)
    assigned_to: string | null;
    tenant_id: string;
    title: string;
    description: string;
    category: string;
    tags: string[];
    status: TicketStatus;
    priority: TicketPriority;
    due_at: Date;
    resolved_at: Date | null;
    closed_at: Date | null;
    deleted_at: Date | null;
    created_at: Date;
    updated_at: Date;
}

const TicketSchema: Schema = new Schema(
    {
        ticket_number: {
            type: String,
            unique: true,
        },
        created_by: {
            type: String,
            required: true,
        },
        assigned_to: {
            type: String,
            default: null,
        },
        tenant_id: {
            type: String,
            required: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            required: true,
        },
        category: {
            type: String,
            required: true,
        },
        tags: {
            type: [String],
            default: [],
        },
        status: {
            type: String,
            enum: Object.values(TicketStatus),
            default: TicketStatus.OPEN,
        },
        priority: {
            type: String,
            enum: Object.values(TicketPriority),
            default: TicketPriority.MEDIUM,
        },
        due_at: {
            type: Date,
            required: true,
        },
        resolved_at: {
            type: Date,
            default: null,
        },
        closed_at: {
            type: Date,
            default: null,
        },
        deleted_at: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    }
);

// Ticket number generation hook
TicketSchema.pre<ITicket>('validate', async function () {
    if (!this.ticket_number) {
        const year = new Date().getFullYear();
        const random = Math.floor(100000 + Math.random() * 900000);
        this.ticket_number = `TCK-${year}-${random}`;
    }
});

export const Ticket: Model<ITicket> = mongoose.model<ITicket>('Ticket', TicketSchema);
