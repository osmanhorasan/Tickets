export default interface User {
    id: string;
    name: string;
    email: string;
    password: string;
    role: string;
    createdAt: Date;
    updatedAt: Date;
}

/** Şifre hash'i çıkarılmış kullanıcı — req.user ve API yanıtları için */
export type SafeUser = Omit<User, 'password'>;
