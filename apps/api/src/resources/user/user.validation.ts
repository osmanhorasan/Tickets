import { z } from 'zod';

const register = z
    .object({
        name: z.string().max(30),
        email: z.string().email(),
        password: z.string().min(6),
    })
    .strict();

const login = z
    .object({
        email: z.string().email(),
        password: z.string(),
    })
    .strict();

export default { register, login };
