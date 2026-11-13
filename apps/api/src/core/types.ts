import type { ZodTypeAny } from 'zod';

/** 'public' → auth'suz, 'authenticated' → JWT zorunlu, string[] → JWT + rol */
export type AuthRule = 'public' | 'authenticated' | string[];

/** 'write' → sahiplik sadece mutasyonlarda, 'all' → okumada da sadece kendi kayıtları */
export type OwnerScope = 'write' | 'all';

export interface OpsConfig {
    list?: boolean;
    get?: boolean;
    create?: boolean;
    /** 'put' | 'patch' | 'both' | false */
    update?: 'put' | 'patch' | 'both' | false;
    /** 'soft' → deletedAt set eder, 'hard' → gerçek silme, false → kapalı */
    delete?: 'soft' | 'hard' | false;
}

export interface ResourceConfig {
    /** Prisma client accessor adı — model Category → 'category' */
    model: string;
    /** URL segmenti — '/api/<path>' */
    path: string;
    ops: OpsConfig;
    auth: {
        read: AuthRule;
        write: AuthRule;
    };
    /** Satır-seviyesi sahiplik alanı — örn. 'authorId', 'organizerId' */
    ownerField?: string;
    /** ownerField kapsamı — varsayılan 'write' */
    ownerScope?: OwnerScope;
    /** create'te ownerField = req.user.id otomatik set edilsin mi (varsayılan: true) */
    autoOwner?: boolean;
    /** Response'a dahil edilecek alanlar — yoksa tüm scalar/enum alanlar */
    publicFields?: string[];
    /** ?q= aramasında contains uygulanacak String alanlar */
    searchable?: string[];
    /** ?<alan>=<değer> ile equality filtrelenen alanlar */
    filterable?: string[];
    /** Üretilen zod şemasının üzerine yazan alan bazlı kurallar */
    fieldRules?: Record<string, ZodTypeAny>;
    /** Varsayılan sıralama — örn. '-createdAt' veya 'name' */
    defaultSort?: string;
}
