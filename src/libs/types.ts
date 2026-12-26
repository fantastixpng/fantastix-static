export type ArticleCover = {
    url: string | undefined;
}

export type ArticleCategory = {
    name: string;
    slug: string;
}

export type ArticleAuthor = {
    name: string;
}

export type Article = {
    id?: number;
    cover: ArticleCover;
    category: ArticleCategory;
    slug: string;
    title: string;
    subtitle: string;
    content: string;
    author: ArticleAuthor;
    date: Date;
    summary: string;
    tags: string[];
}

export type Product = {
    name: string;
    link: string | undefined;
    imgSrc: string | Blob | undefined;
    type: string[];
    desc: string;
    stack: string[];
    tags?: string[];
}

export type ProjectDetails = {
    name: string;
    imgSrc: string;
    tags?: string[];
    customerRequirements?: string;
    problem?: string;
    problemDetails?: string[];
    solution?: string;
    solutionFeatures?: string[];
    technologies?: string[];
    timeline?: {
        start?: string;
        end?: string;
        status?: string
    };
    team?: {
        name: string;
        role: string
    }[];
    results?: {
        value: string | number;
        label: string
    }[];
    testimonial?: {
        quote: string;
        author: string;
        position: string
    };
    links?: {
        label: string;
        url: string
    }[];
};