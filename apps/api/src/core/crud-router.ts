import { Router, Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import HttpException from '../utils/exceptions/http.exception';
import { guardFor, validateBody } from '../middleware/authorize.middleware';
import { buildModelSchema } from './zod-schema';
import { parseListQuery } from './query-parser';
import { toHttpException } from './errors';
import type { ResourceConfig } from './types';

/* eslint-disable @typescript-eslint/no-explicit-any */

interface ModelDelegate {
    findMany(args: any): Promise<any[]>;
    findFirst(args: any): Promise<any>;
    count(args: any): Promise<number>;
    create(args: any): Promise<any>;
    update(args: any): Promise<any>;
    delete(args: any): Promise<any>;
}

function delegateFor(model: string): ModelDelegate {
    const delegate = (prisma as unknown as Record<string, unknown>)[model];
    if (!delegate) {
        throw new Error(`Prisma delegate bulunamadı: prisma.${model}`);
    }
    return delegate as ModelDelegate;
}

/**
 * Bir ResourceConfig'ten 5 metotlu Express router üretir.
 * GET liste / GET :id / POST / PUT / PATCH / DELETE (soft|hard) —
 * kapalı ops'lar hiç mount edilmez (404).
 */
export function defineResource(config: ResourceConfig): Router {
    const router = Router();
    const db = delegateFor(config.model);
    const ops = { update: false, delete: false, ...config.ops };

    const createSchema = ops.create
        ? buildModelSchema(config, 'create')
        : null;
    const patchSchema =
        ops.update === 'patch' || ops.update === 'both'
            ? buildModelSchema(config, 'patch')
            : null;
    const putSchema =
        ops.update === 'put' || ops.update === 'both'
            ? buildModelSchema(config, 'create')
            : null;

    const readGuards = guardFor(config.auth.read);
    const writeGuards = guardFor(config.auth.write);
    const autoOwner = config.autoOwner !== false && !!config.ownerField;
    const ownerScope = config.ownerScope ?? 'write';

    const select = config.publicFields
        ? Object.fromEntries(config.publicFields.map((f) => [f, true]))
        : undefined;

    /** ownerField + non-ADMIN → sadece kendi kayıtlarına dokunur */
    const ownerWhere = (req: Request): Record<string, unknown> => {
        if (
            !config.ownerField ||
            !req.user ||
            req.user.role === 'ADMIN'
        ) {
            return {};
        }
        return { [config.ownerField]: req.user.id };
    };

    const list = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const q = parseListQuery(req, config);
            if (ownerScope === 'all') {
                Object.assign(q.where, ownerWhere(req));
            }
            const [data, total] = await Promise.all([
                db.findMany({
                    where: q.where,
                    orderBy: q.orderBy,
                    skip: q.skip,
                    take: q.take,
                    select,
                }),
                db.count({ where: q.where }),
            ]);
            res.json({
                data,
                meta: {
                    total,
                    page: q.page,
                    limit: q.limit,
                    pages: Math.ceil(total / q.limit),
                },
            });
        } catch (error) {
            next(toHttpException(error));
        }
    };

    const getOne = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const where: Record<string, unknown> = {
                id: req.params.id,
                deletedAt: null,
            };
            if (ownerScope === 'all') Object.assign(where, ownerWhere(req));
            const data = await db.findFirst({ where, select });
            if (!data) throw new HttpException(404, 'Kayıt bulunamadı');
            res.json({ data });
        } catch (error) {
            next(toHttpException(error));
        }
    };

    const create = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = { ...req.body };
            if (autoOwner && req.user) {
                data[config.ownerField as string] = req.user.id;
            }
            const created = await db.create({ data, select });
            res.status(201).json({ data: created });
        } catch (error) {
            next(toHttpException(error));
        }
    };

    const update = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            // Sahiplik kontrolü — başkasının kaydı 404 döner (varlığı sızmaz)
            const existing = await db.findFirst({
                where: {
                    id: req.params.id,
                    deletedAt: null,
                    ...ownerWhere(req),
                },
            });
            if (!existing) throw new HttpException(404, 'Kayıt bulunamadı');
            const updated = await db.update({
                where: { id: req.params.id },
                data: req.body,
                select,
            });
            res.json({ data: updated });
        } catch (error) {
            next(toHttpException(error));
        }
    };

    const remove = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const existing = await db.findFirst({
                where: {
                    id: req.params.id,
                    deletedAt: null,
                    ...ownerWhere(req),
                },
            });
            if (!existing) throw new HttpException(404, 'Kayıt bulunamadı');
            if (ops.delete === 'soft') {
                await db.update({
                    where: { id: req.params.id },
                    data: { deletedAt: new Date() },
                });
            } else {
                await db.delete({ where: { id: req.params.id } });
            }
            res.status(204).send();
        } catch (error) {
            next(toHttpException(error));
        }
    };

    if (ops.list) router.get('/', ...readGuards, list);
    if (ops.get) router.get('/:id', ...readGuards, getOne);
    if (ops.create && createSchema) {
        router.post('/', ...writeGuards, validateBody(createSchema), create);
    }
    if ((ops.update === 'put' || ops.update === 'both') && putSchema) {
        router.put('/:id', ...writeGuards, validateBody(putSchema), update);
    }
    if ((ops.update === 'patch' || ops.update === 'both') && patchSchema) {
        router.patch('/:id', ...writeGuards, validateBody(patchSchema), update);
    }
    if (ops.delete) router.delete('/:id', ...writeGuards, remove);

    return router;
}
