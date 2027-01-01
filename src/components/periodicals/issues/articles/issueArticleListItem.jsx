import PropTypes from 'prop-types';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { Button, Group, Paper, Text, rem } from '@mantine/core';

// Local Imports
import { IconIssueArticle, IconReaderImage, IconReaderText } from '@/components/icon';
import If from '@/components/if';
import shared from '@/components/literatureListItem.module.css';
import { useGetIssuePagesQuery } from '@/store/slices/issues.api';
import { PageStatus } from '@/models';
//-------------------------------------

const ITEM_HEIGHT = rem(64);
const COVER_WIDTH = rem(56);

const IssueArticleListItem = ({ libraryId, periodicalId, volumeNumber, issueNumber, issue, article }) => {
    const { t } = useTranslation();
    const [imgError, setImgError] = useState(false);

    const icon = <IconIssueArticle width={32} />;

    // Prefer the article's own typed content; if it has none but scanned pages have been
    // assigned to it, read those instead (opening on the article's first page), rather than
    // linking to an empty text reader.
    const hasArticleContent = article.contents?.length > 0;
    const { data: pages } = useGetIssuePagesQuery({
        url: issue?.links?.pages,
        status: PageStatus.All,
        pageSize: issue?.pageCount,
    }, { skip: hasArticleContent || !issue?.links?.pages || !(issue?.pageCount > 0) });
    const hasArticlePages = useMemo(() => pages?.data?.some((p) => p.articleId === article.id) ?? false, [pages, article.id]);

    const base = `/libraries/${libraryId}/periodicals/${periodicalId}/volumes/${volumeNumber}/issues/${issueNumber}`;
    const link = hasArticleContent
        ? `${base}/articles/${article.sequenceNumber}`
        : hasArticlePages
            ? `${base}/ebook?format=pages&articleId=${article.id}`
            : null;
    const readIcon = hasArticleContent ? <IconReaderText height={14} /> : <IconReaderImage height={14} />;
    const authors = (article.authors ?? []).map((author) => author.name).join(', ');

    return (
        <Paper withBorder radius="md" className={shared.item} style={{ height: ITEM_HEIGHT }}>
            <Group gap="md" wrap="nowrap" align="stretch" className={shared.row}>
                <div className={shared.cover} style={{ width: COVER_WIDTH }}>
                    <If condition={article.links?.image && !imgError} elseChildren={<div className={shared.coverFallback}>{icon}</div>}>
                        <img src={article?.links?.image} alt="" loading="lazy" onError={() => setImgError(true)} className={shared.coverImage} />
                    </If>
                </div>
                <Group gap="xs" wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
                    <If condition={link} elseChildren={<Text truncate="end" fw={600}>{article.title}</Text>}>
                        <Text component={Link} to={link} truncate="end" fw={600}>{article.title}</Text>
                    </If>
                    <If condition={authors}>
                        <Text size="sm" c="dimmed" truncate="end">{t('bookPage.by')} {authors}</Text>
                    </If>
                </Group>
                <If condition={link}>
                    <Button component={Link} to={link} variant="light" size="compact-sm" visibleFrom="xs" ms="md" me="md"
                        style={{ alignSelf: 'center' }}
                        leftSection={readIcon}>
                        {t('actions.view')}
                    </Button>
                </If>
            </Group>
        </Paper>
    );
};

IssueArticleListItem.propTypes = {
    libraryId: PropTypes.string,
    periodicalId: PropTypes.string,
    volumeNumber: PropTypes.string,
    issueNumber: PropTypes.string,
    issue: PropTypes.shape({
        pageCount: PropTypes.number,
        links: PropTypes.shape({
            pages: PropTypes.string,
        }),
    }),
    article: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        sequenceNumber: PropTypes.number,
        authors: PropTypes.array,
        contents: PropTypes.arrayOf(PropTypes.object),
        links: PropTypes.shape({
            image: PropTypes.string
        })
    })
};

export default IssueArticleListItem;
