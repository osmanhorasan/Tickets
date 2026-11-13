import { Prisma } from '@prisma/client';
import type { Request } from 'express';
import type { ResourceConfig } from './types';

export interface ParsedListQuery {
    where: Record<string, unknown>;
    orderBy: Record<string, 'asc' | 'desc'>;
    skip: number;
    take: number;
    page: number;
    limit: number;
}

function scalarFields(modelName: string): Map<string, string> {
    const model = Prisma.dmmf.datamodel.models.find(
        (m) => m.name.toLowerCase() === modelName.toLowerCase()
    );
    const map = new Map<string, string>();
    if (model) {
        for (const f of model.fields) {
            if (f.kind !== 'object' && !f.isList) map.set(f.name, f.type);
        }
    }
    return map;
}

/** Query string değerini alan tipine göre coerce et */
function coerce(type: string | undefined, value: string): unknown {
    if (type === 'Int' || type === 'Float' || type === 'Decimal') {
        const n = Number(value);
        return Number.isNaN(n) ? value : n;
    }
    if (type === 'Boolean') {
        if (value === 'true') return true;
        if (value === 'false') return false;
    }
    return value;
}

const RESERVED_PARAMS = new Set(['page', 'limit', 'sort', 'q']);

export function parseListQuery(
    req: Request,
    config: ResourceConfig
): ParsedListQuery {
    const page = Math.max(1, Number.parseInt(String(req.query.page)) || 1);
    const limit = Math.min(
        100,
        Math.max(1, Number.parseInt(String(req.query.limit)) || 20)
    );

    const where: Record<string, unknown> = { deletedAt: null };
    const types = scalarFields(config.model);

    // filterable alanlara equality filtre — ?city=İstanbul
    if (config.filterable) {
        for (const field of config.filterable) {
            const raw = req.query[field];
            if (typeof raw === 'string' && raw !== '') {
                where[field] = coerce(types.get(field), raw);
            }
        }
    }

    // ?q= → searchable alanlarda OR contains
    const q = req.query.q;
    if (typeof q === 'string' && q !== '' && config.searchable?.length) {
        where.OR = config.searchable.map((field) => ({
            [field]: { contains: q, mode: 'insensitive' },
        }));
    }

    // ?sort=-createdAt veya ?sort=name — sadece modelde var olan scalar alan
    let orderBy: Record<string, 'asc' | 'desc'> = { createdAt: 'desc' };
    const sortParam =
        (typeof req.query.sort === 'string' && req.query.sort) ||
        config.defaultSort;
    if (sortParam) {
        const desc = sortParam.startsWith('-');
        const field = desc ? sortParam.slice(1) : sortParam;
        if (types.has(field) && !RESERVED_PARAMS.has(field)) {
            orderBy = { [field]: desc ? 'desc' : 'asc' };
        }
    } else if (!types.has('createdAt')) {
        orderBy = {};
    }

    return {
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        page,
        limit,
    };
}
