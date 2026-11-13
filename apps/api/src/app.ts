import express, { Application } from 'express';
import compression from 'compression';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import Controller from './utils/interfaces/controller.interface';
import ErrorMiddleware from './middleware/error.middleware';

class App {
    public express: Application;
    public port: number;

    constructor(controllers: Controller[], port: number) {
        this.express = express();
        this.port = port;

        this.initialiseMiddleware();
        this.initialiseControllers(controllers);
        this.initialiseErrorHandling();
    }

    private initialiseMiddleware(): void {
        this.express.use(helmet());
        this.express.use(
            cors({
                origin: process.env.WEB_ORIGIN ?? 'http://localhost:3000',
            })
        );
        this.express.use(morgan('dev'));
        this.express.use(express.json());
        this.express.use(express.urlencoded({ extended: false }));
        this.express.use(compression());

        // Auth uçları brute force'a karşı sınırlı
        const authLimiter = rateLimit({
            windowMs: 15 * 60 * 1000,
            limit: 20,
            standardHeaders: true,
            legacyHeaders: false,
        });
        this.express.use('/api/users/register', authLimiter);
        this.express.use('/api/users/login', authLimiter);

        this.express.get('/api/health', (_req, res) => {
            res.status(200).json({ status: 'ok', service: 'tickets-api' });
        });
    }

    private initialiseControllers(controllers: Controller[]): void {
        controllers.forEach((controller: Controller) => {
            this.express.use('/api', controller.router);
        });
    }

    private initialiseErrorHandling(): void {
        this.express.use(ErrorMiddleware);
    }

    public listen(): void {
        this.express.listen(this.port, () => {
            console.log(`App listening on the port ${this.port}`);
        });
    }
}

export default App;
