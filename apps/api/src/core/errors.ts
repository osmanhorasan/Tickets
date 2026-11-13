import { Prisma } from '@prisma/client';
import HttpException from '../utils/exceptions/http.exception';

/** Prisma bilinen hata kodlarını HTTP durumuna eşler; diğerleri 500 olarak sarılır */
export function toHttpException(error: unknown): HttpException {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
        switch (error.code) {
            case 'P2002': {
                const target = (error.meta?.target as string[]) ?? [];
                return new HttpException(
                    409,
                    `Kayıt zaten mevcut: ${target.join(', ') || 'unique alan'}`
                );
            }
            case 'P2025':
                return new HttpException(404, 'Kayıt bulunamadı');
            case 'P2003':
                return new HttpException(
                    409,
                    'İlişkili kayıt nedeniyle işlem yapılamıyor'
                );
        }
    }
    if (error instanceof HttpException) return error;
    return new HttpException(
        500,
        error instanceof Error ? error.message : 'Beklenmeyen hata'
    );
}
