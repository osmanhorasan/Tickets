import { z } from 'zod';
import type { ResourceConfig } from './types';

/**
 * Tüm generic CRUD kaynaklarının tek kayıt noktası.
 * Yeni kaynak = Prisma'da model + burada bir config bloğu — dosya açmaya gerek yok.
 *
 * auth.read:    'public' | 'authenticated' | ['ROL', ...]
 * auth.write:   'authenticated' | ['ROL', ...]
 * ownerField:   kayıt sahipliği alanı — non-ADMIN kullanıcı sadece kendi kaydına dokunur
 * publicFields: response'a dahil alanlar (allowlist)
 */
export const registry: ResourceConfig[] = [
    {
        model: 'category',
        path: 'categories',
        ops: { list: true, get: true, create: true, update: 'both', delete: 'soft' },
        auth: { read: 'public', write: ['ADMIN'] },
        publicFields: ['id', 'name', 'slug', 'createdAt'],
        searchable: ['name', 'slug'],
        filterable: ['slug'],
        defaultSort: 'name',
        fieldRules: {
            name: z.string().min(2).max(60),
            slug: z
                .string()
                .min(2)
                .max(60)
                .regex(/^[a-z0-9-]+$/, 'slug küçük harf, rakam ve tire içerir'),
        },
    },
    {
        model: 'post',
        path: 'posts',
        ops: { list: true, get: true, create: true, update: 'both', delete: 'soft' },
        auth: { read: 'public', write: 'authenticated' },
        ownerField: 'authorId',
        publicFields: ['id', 'title', 'body', 'authorId', 'createdAt'],
        searchable: ['title', 'body'],
        filterable: ['authorId'],
        fieldRules: {
            title: z.string().min(3).max(120),
            body: z.string().min(1).max(5000),
        },
    },
];
