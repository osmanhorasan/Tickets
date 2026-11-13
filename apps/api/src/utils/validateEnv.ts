import { cleanEnv, str, port } from 'envalid';

function validateEnv(): void {
    cleanEnv(process.env, {
        NODE_ENV: str({
            choices: ['development', 'test', 'production'],
            default: 'development',
        }),
        PORT: port({ default: 3001 }),
        DATABASE_URL: str(),
        JWT_SECRET: str(),
        WEB_ORIGIN: str({ default: 'http://localhost:3000' }),
    });
}

export default validateEnv;
