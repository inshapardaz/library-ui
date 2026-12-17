import PropTypes from 'prop-types';
import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { Button, Divider, Group, Paper, Stack, Text, rem } from '@mantine/core';

// local imports
import { IconAuthor, IconBooks, IconWritings, IconPoetries, IconReaderText } from '@/components/icon';
import IconText from '@/components/iconText';
import If from '@/components/if';
import shared from '@/components/literatureListItem.module.css';
//-------------------------------------

// An author has no description, page/chapter counts or series info, so its row needs much less
// height than a book's - overriding the shared card/cover sizing inline, where it reliably wins.
const ITEM_HEIGHT = rem(120);
const COVER_WIDTH = rem(120);

const AuthorListItem = ({ libraryId, author }) => {
    const { t } = useTranslation();
    const [imgError, setImgError] = useState(false);

    const icon = <IconAuthor width={32} />;
    const link = `/libraries/${libraryId}/authors/${author.id}`;
    const iconStyle = { color: 'var(--mantine-color-dark-2)' };

    const metaSegments = [
        author.bookCount > 0 && (
            <IconText key="books" size="sm" link={`/libraries/${libraryId}/explore/books?author=${author.id}`}
                icon={<IconBooks height={16} style={iconStyle} />} text={t('author.bookCount', { count: author.bookCount })} />
        ),
        author.articleCount > 0 && (
            <IconText key="writings" size="sm" link={`/libraries/${libraryId}/explore/writings?author=${author.id}`}
                icon={<IconWritings height={16} style={iconStyle} />} text={t('author.articleCount', { count: author.articleCount })} />
        ),
        author.poetryCount > 0 && (
            <IconText key="poetry" size="sm" link={`/libraries/${libraryId}/explore/poetry?author=${author.id}`}
                icon={<IconPoetries height={16} style={iconStyle} />} text={t('author.poetryCount', { count: author.poetryCount })} />
        ),
    ].filter(Boolean);

    return (
        <Paper withBorder radius="md" className={shared.item} style={{ height: ITEM_HEIGHT }}>
            <Group gap="md" wrap="nowrap" align="stretch" className={shared.row}>
                <div className={shared.cover} style={{ width: COVER_WIDTH }}>
                    <If condition={author.links?.image && !imgError} elseChildren={<div className={shared.coverFallback}>{icon}</div>}>
                        <img src={author?.links?.image} alt="" loading="lazy" onError={() => setImgError(true)} className={shared.coverImage} />
                    </If>
                </div>
                <Stack gap={6} py="md" style={{ flex: 1, minWidth: 0 }}>
                    <Text component={Link} to={link} truncate="end" fw={700} size="lg">{author.name}</Text>
                    <Stack gap={6} mt="auto">
                        <If condition={metaSegments.length > 0}>
                            <Group gap="sm" wrap="wrap">
                                {metaSegments.map((segment, index) => (
                                    <Fragment key={index}>
                                        {index > 0 && <Divider orientation="vertical" />}
                                        {segment}
                                    </Fragment>
                                ))}
                            </Group>
                        </If>
                    </Stack>
                </Stack>
                <Button component={Link} to={link} variant="light" size="compact-md" visibleFrom="xs" ml="md" mr="xl"
                    style={{ alignSelf: 'center' }}
                    leftSection={<IconReaderText height={16} />}>
                    {t('actions.view')}
                </Button>
            </Group>
        </Paper>
    );
};

AuthorListItem.propTypes = {
    libraryId: PropTypes.string,
    author: PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string,
        authorType: PropTypes.string,
        bookCount: PropTypes.number,
        articleCount: PropTypes.number,
        poetryCount: PropTypes.number,
        links: PropTypes.shape({
            image: PropTypes.string
        })
    })
}

export default AuthorListItem;
