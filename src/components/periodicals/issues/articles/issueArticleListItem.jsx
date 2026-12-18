import PropTypes from 'prop-types';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { Button, Group, Paper, Text, rem } from '@mantine/core';

// Local Imports
import { IconIssueArticle, IconReaderText } from '@/components/icon';
import If from '@/components/if';
import shared from '@/components/literatureListItem.module.css';
//-------------------------------------

const ITEM_HEIGHT = rem(64);
const COVER_WIDTH = rem(56);

const IssueArticleListItem = ({ libraryId, periodicalId, volumeNumber, issueNumber, article }) => {
    const { t } = useTranslation();
    const [imgError, setImgError] = useState(false);

    const icon = <IconIssueArticle width={32} />;
    const link = `/libraries/${libraryId}/periodicals/${periodicalId}/volumes/${volumeNumber}/issues/${issueNumber}/articles/${article.sequenceNumber}`;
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
                    <Text component={Link} to={link} truncate="end" fw={600}>{article.title}</Text>
                    <If condition={authors}>
                        <Text size="sm" c="dimmed" truncate="end">{t('bookPage.by')} {authors}</Text>
                    </If>
                </Group>
                <Button component={Link} to={link} variant="light" size="compact-sm" visibleFrom="xs" ms="md" me="md"
                    style={{ alignSelf: 'center' }}
                    leftSection={<IconReaderText height={14} />}>
                    {t('actions.view')}
                </Button>
            </Group>
        </Paper>
    );
};

IssueArticleListItem.propTypes = {
    libraryId: PropTypes.string,
    periodicalId: PropTypes.string,
    volumeNumber: PropTypes.string,
    issueNumber: PropTypes.string,
    article: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        sequenceNumber: PropTypes.number,
        authors: PropTypes.array,
        links: PropTypes.shape({
            image: PropTypes.string
        })
    })
};

export default IssueArticleListItem;
