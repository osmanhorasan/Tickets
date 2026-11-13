import bcrypt from 'bcryptjs';
import prisma from '../../utils/prisma';
import token from '../../utils/token';

class UserService {
    /**
     * Register a new user
     */
    public async register(
        name: string,
        email: string,
        password: string,
        role: string
    ): Promise<string> {
        const existing = await prisma.user.findUnique({ where: { email } });

        if (existing) {
            throw new Error('Bu e-posta adresi zaten kayıtlı');
        }

        const hash = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: { name, email, password: hash, role },
        });

        return token.createToken(user);
    }

    /**
     * Attempt to login a user
     */
    public async login(email: string, password: string): Promise<string> {
        const user = await prisma.user.findUnique({ where: { email } });

        // Kullanıcı yok/yanlış şifre ayrımı bilgi sızdırmasın diye tek mesaj
        if (!user || !(await bcrypt.compare(password, user.password))) {
            throw new Error('Geçersiz e-posta veya şifre');
        }

        return token.createToken(user);
    }
}

export default UserService;
