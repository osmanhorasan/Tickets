import { Request, Response, NextFunction } from 'express';
import token from '../utils/token';
import prisma from '../utils/prisma';
import HttpException from '../utils/exceptions/http.exception';

async function authenticatedMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<Response | void> {
    const bearer = req.headers.authorization;

    if (!bearer || !bearer.startsWith('Bearer ')) {
        return next(new HttpException(401, 'Unauthorised'));
    }

    const accessToken = bearer.split('Bearer ')[1].trim();
    try {
        const payload = await token.verifyToken(accessToken);

        const user = await prisma.user.findUnique({
            where: { id: payload.id },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        if (!user) {
            return next(new HttpException(401, 'Unauthorised'));
        }

        req.user = user;

        return next();
    } catch {
        return next(new HttpException(401, 'Unauthorised'));
    }
}

export default authenticatedMiddleware;
