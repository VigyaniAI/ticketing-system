import app from './app.js';
import { connectDB } from './db/index.js';
import dotenv from 'dotenv';

dotenv.config();

const port = parseInt(process.env.PORT || '3000');
const host = '0.0.0.0';

const start = async () => {
    try {
        await connectDB();

        await app.listen({ port, host });
        console.log(`Server listening on http://localhost:${port}`);
    } catch (err) {
        app.log.error(err);
        process.exit(1);
    }
};

start();
