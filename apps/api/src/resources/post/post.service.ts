import prisma from '../../utils/prisma';
import Post from './post.interface';

class PostService {
    /**
     * Create a new post
     */
    public async create(title: string, body: string): Promise<Post> {
        return prisma.post.create({ data: { title, body } });
    }
}

export default PostService;
