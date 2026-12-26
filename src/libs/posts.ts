import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { Article } from './types';

const postsDirectory = path.join(process.cwd(), 'src/content/posts');

// export function getAllPosts(): Article[] {
//     const fileNames = fs.readdirSync(postsDirectory);

//     const posts = fileNames
//         .filter((fileName) => fileName.endsWith('.md'))
//         .map((fileName) => {
//             const slug = fileName.replace(/\.md$/, '');
//             return getPostBySlug(slug);
//         });

//     // Sort posts newest first
//     return posts.sort((a, b) => (new Date(a.date).getTime() < new Date(b.date).getTime() ? 1 : -1));
// }

// export function getPostBySlug(slug: string): Article {
//     const fullPath = path.join(postsDirectory, `${slug}.md`);
//     const fileContents = fs.readFileSync(fullPath, 'utf8');
//     const { data, content } = matter(fileContents);

//     return {
//         title: data.title,
//         subtitle: data.subtitle || '',
//         slug,
//         date: data.date,
//         summary: data.summary || '',
//         tags: data.tags || [],
//         content,
//         cover: {
//             localFile: undefined,
//             url: data.cover || undefined,
//         },
//         category: {
//             name: data.category || '',
//             slug
//         },
//         author: {
//             name: data.author || '',
//         },
//     };
// }

export function getAllPosts(): Article[] {
    const files = fs.readdirSync(postsDirectory).filter(f => f.endsWith('.md'));

    return files
        .map(file => {
            const raw = fs.readFileSync(path.join(postsDirectory, file), 'utf8');
            const { data, content } = matter(raw);
            const slug = data.slug || path.basename(file, '.md');

            return {
                slug,
                title: data.title,
                subtitle: data.subtitle || '',
                date: data.date,
                summary: data.summary || '',
                tags: data.tags || [],
                category: {
                    name: typeof data.category == 'object' ? data.category.name : data.category,
                    slug: typeof data.category == 'object' ? data.category.slug : ''
                },
                author: {
                    name: typeof data.author == 'object' ? data.author.name : data.author
                },
                content,
                cover: {
                    url: (typeof data.cover == 'object' ? data.cover.url : data.cover) || undefined,
                    alt: typeof data.cover == 'object' ? data.cover.alt : data.subtitle
                },
            };
        })
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getPostBySlug(slug: string): Article | undefined {
    return getAllPosts().find(p => p.slug === slug);
}