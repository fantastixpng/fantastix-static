'use client';

import Link from "next/link"
import { Badge, Card, CardBody, CardHeader, CardImg, CardLink, CardSubtitle, CardText, CardTitle } from "react-bootstrap"
import { Article } from "../libs/types";
import { formatDate } from "@/libs/utils";

type ArticleCardProps = {
    article: Article
}

const ArticleCard = ({ article }: ArticleCardProps) => {
    const handleClick = () => {
        // window.location.href = `/blog/articles/${article.slug}`;
    };

    return (
        <Card onClick={handleClick} className="hover">
            <CardHeader>
                <CardImg
                    src={article.cover.url}
                    alt={article.title}
                />
            </CardHeader>
            <CardBody>
                <CardText><Badge as={Link} href={`/blog/category/${article.category.slug}`}>{article.category.name}</Badge></CardText>
                <CardTitle><CardLink href={`/blog/${article.slug}`}>{article.title}</CardLink></CardTitle>
                {article.subtitle && <CardSubtitle>{article.subtitle}</CardSubtitle>}
                <CardText>{article.content.substring(0, 100)}...</CardText>
                <CardText className="text-muted">
                    <small>By {article.author.name} on {formatDate(article.date)}</small>
                </CardText>
            </CardBody>
        </Card>
    )
}

export default ArticleCard;