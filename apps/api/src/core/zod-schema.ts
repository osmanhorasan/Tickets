import { Prisma } from '@prisma/client';
import { z, type ZodTypeAny } from 'zod';
import type { ResourceConfig } from './types';

/** Client'ın gönderemeyeceği sistem alanları */
const SYSTEM_FIELDS = new Set(['id', 'createdAt', 'updatedAt', 'deletedAt']);

type SchemaMode = 'create' | 'patch';

function findModel(modelName: string) {
    const model = Prisma.dmmf.datamodel.models.find(
        (m) => m.name.toLowerCase() === modelName.toLowerCase()
    );
    if (!model) {
        throw new Error(`DMMF'de model bulunamadı: ${modelName}`);
    }
    return model;
}

function findEnum(typeName: string) {
    return Prisma.dmmf.datamodel.enums.find((e) => e.name === typeName);
}

function fieldToZod(field: Prisma.DMMF.Field): ZodTypeAny {
    if (field.kind === 'enum') {
        const enumDef = findEnum(field.type);
        if (enumDef) {
            return z.enum(enumDef.values.map((v) => v.name) as [string, ...string[]]);
        }
        return z.string();
    }

    switch (field.type) {
        case 'String':
            return z.string();
        case 'Int':
            return z.number().int();
        case 'Float':
        case 'Decimal':
            return z.number();
        case 'Boolean':
            return z.boolean();
        case 'DateTime':
            return z.coerce.date();
        case 'BigInt':
            return z.coerce.bigint();
        case 'Json':
            return z.unknown();
        default:
            return z.unknown();
    }
}

/**
 * Prisma DMMF metadata'sından zod şeması üretir.
 * - Relation ve liste alanları atlanır
 * - Sistem alanları (id, createdAt, updatedAt, deletedAt) hariç tutulur
 * - autoOwner aktifse ownerField body'den hariç tutulur
 * - 'patch' modunda tüm alanlar opsiyonel
 * - config.fieldRules ile alan bazlı override
 */
export function buildModelSchema(
    config: ResourceConfig,
    mode: SchemaMode
): z.ZodObject<Record<string, ZodTypeAny>> {
    const model = findModel(config.model);
    const autoOwner = config.autoOwner !== false && !!config.ownerField;

    const shape: Record<string, ZodTypeAny> = {};

    for (const field of model.fields) {
        // Sadece scalar + enum; relation (object) ve liste alanları alınmaz
        if (field.kind === 'object' || field.isList) continue;
        if (SYSTEM_FIELDS.has(field.name)) continue;
        if (autoOwner && field.name === config.ownerField) continue;

        let schema = fieldToZod(field);

        const required = field.isRequired && !field.hasDefaultValue;
        if (!required || mode === 'patch') {
            schema = schema.optional();
        }

        shape[field.name] = schema;
    }

    if (config.fieldRules) {
        for (const [name, rule] of Object.entries(config.fieldRules)) {
            if (SYSTEM_FIELDS.has(name)) continue;
            shape[name] = mode === 'patch' ? rule.optional() : rule;
        }
    }

    return z.object(shape).strict();
}
