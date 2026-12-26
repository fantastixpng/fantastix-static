import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { getAllPosts, getPostBySlug } from '@/libs/posts';
import Link from 'next/link';
import { formatDate } from '@/libs/utils';

export async function generateStaticParams() {
    const posts = getAllPosts();
    return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    try {
        const post = getPostBySlug(slug);
        if (!post) throw new Error('Not Found');
        return { title: post.title, description: post.summary };
    } catch {
        return { title: 'Post Not Found' };
    }
}

export default async function PostPage(props: PageProps<'/blog/[slug]'>) {
    const { slug } = await props.params;

    let post;

    try {
        post = getPostBySlug(slug);
    } catch {
        notFound();
    }

    if (!post) {
        return (
            <div className="alert alert-warning" role="alert">
                Post not found.{' '}
                <Link href="/" className="alert-link">
                    Back to list
                </Link>
            </div>
        );
    }

    return (
        <div>
            <Link href="/blog" className="d-inline-block mb-3">
                &larr; Back to list
            </Link>

            <article>
                <header className="mb-8">
                    {/* <time>{formatDate(post.date)}</time> */}
                    <h1>{post.title}</h1>
                    {post.subtitle && (
                        <p className="lead text-body-secondary">{post.subtitle}</p>
                    )}

                    <div className="d-flex flex-wrap gap-2 align-items-center mb-2">
                        <span className="badge text-bg-secondary">
                            {post.category.name}
                        </span>
                        {post.tags.map((tag) => (
                            <span key={tag} className="badge text-bg-light border">
                                #{tag}
                            </span>
                        ))}
                    </div>

                    <small className="text-body-secondary">
                        By {post.author.name} &middot; {formatDate(post.date)}
                    </small>
                </header>

                <div className="border-top pt-3">
                    <MDXRemote source={post.content} />
                </div>
            </article>
        </div>
    );

}
