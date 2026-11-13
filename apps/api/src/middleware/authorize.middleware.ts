import { Request, Response, NextFunction, RequestHandler } from 'express';
import { ZodSchema } from 'zod';
import HttpException from '../utils/exceptions/http.exception';
import authenticated from './authenticated.middleware';
import type { AuthRule } from '../core/types';

/**
 * AuthRule → middleware zinciri.
 * 'public' → [], 'authenticated' → [JWT], roles[] → [JWT, rol kontrolü]
 */
export function guardFor(rule: AuthRule): RequestHandler[] {
    if (rule === 'public') return [];
    if (rule === 'authenticated') return [authenticated];
    return [authenticated, requireRole(...rule)];
}

/** Rol bazlı yetki — req.user.role listede değilse 403 */
export function requireRole(...roles: string[]): RequestHandler {
    return (req: Request, _res: Response, next: NextFunction): void => {
        if (!req.user) {
            return next(new HttpException(401, 'Unauthorised'));
        }
        if (!roles.includes(req.user.role)) {
            return next(new HttpException(403, 'Bu işlem için yetkiniz yok'));
        }
        next();
    };
}

/** Zod şeması ile body doğrulama — hatalar 400 + detay */
export function validateBody(schema: ZodSchema): RequestHandler {
    return (req: Request, res: Response, next: NextFunction): void => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            const errors = result.error.issues.map(
                (i) => `${i.path.join('.')}: ${i.message}`
            );
            res.status(400).send({ errors });
            return;
        }
        req.body = result.data;
        next();
    };
}
