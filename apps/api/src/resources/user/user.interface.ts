import type { User } from '@prisma/client';

export type { User };

/** Şifre hash'i çıkarılmış kullanıcı — req.user ve API yanıtları için */
export type SafeUser = Omit<User, 'password'>;
