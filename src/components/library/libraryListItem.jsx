import PropTypes from 'prop-types';
import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { Badge, Box, Button, Divider, Group, Paper, Stack, Text, Tooltip } from '@mantine/core';

// Local Imports
import { IconLibrary, IconLanguage, IconReaderText } from '@/components/icon';
import If from '@/components/if';
import shared from '@/components/literatureListItem.module.css';
import classes from './libraryListItem.module.css';
//-------------------------------------

// Same bordered card-row shape as the book/writing/etc. list items - a cover tile, title with the
// public/members badge, description, and a meta row (language, counts), ending in a View button.
// The cover is widened past the shared default (see libraryListItem.module.css) since a library's
// image is more of a banner/logo than a book-style portrait cover.
const LibraryListItem = ({ library }) => {
    const { t } = useTranslation();
    const [imgError, setImgError] = useState(false);
    const icon = <IconLibrary width={40} style={{ color: 'var(--mantine-color-dark-1)' }} />;
    const link = `/libraries/${library.id}`;
    const counts = [
        ['bookCount', 'landing.books'],
        ['authorCount', 'landing.authors'],
        ['seriesCount', 'landing.series'],
    ].filter(([field]) => typeof library[field] === 'number');

    const metaSegments = [
        library.language && (
            <Group key="language" gap={4} wrap="nowrap">
                <IconLanguage height={16} style={{ color: 'var(--mantine-color-dark-2)' }} />
                <Text size="sm" c="dimmed">{t(`languages.${library.language}`)}</Text>
            </Group>
        ),
        ...counts.map(([field, key]) => (
            <Text key={field} size="sm"><Text span fw={700}>{library[field]}</Text> {t(key, { count: '' }).trim()}</Text>
        )),
    ].filter(Boolean);

    return (
        <Paper withBorder radius="md" className={shared.item}>
            <Group gap="md" wrap="nowrap" align="stretch" className={shared.row}>
                <div className={`${shared.cover} ${classes.cover}`}>
                    <If condition={library.links?.image && !imgError} elseChildren={<div className={shared.coverFallback}>{icon}</div>}>
                        <img src={library.links?.image} alt="" loading="lazy" onError={() => setImgError(true)} className={shared.coverImage} />
                    </If>
                </div>
                <Stack gap={6} py="md" style={{ flex: 1, minWidth: 0 }}>
                    <Group gap="xs" wrap="nowrap" justify="flex-start">
                        <Text component={Link} to={link} truncate="end" fw={700} size="lg" maw="75%">{library.name}</Text>
                        <Badge variant={library.public ? 'light' : 'filled'} color={library.public ? 'accent' : 'gray'}>
                            {library.public ? t('landing.public') : t('landing.members')}
                        </Badge>
                    </Group>
                    <Box visibleFrom="sm" className={shared.description}>
                        {library.description ? (
                            <Tooltip label={library.description} withArrow>
                                <Text size="sm" c="dimmed" lineClamp={2}>{library.description}</Text>
                            </Tooltip>
                        ) : (
                            <Text size="sm" fs="italic" c="dimmed">{t('library.noDescription')}</Text>
                        )}
                    </Box>
                    <If condition={metaSegments.length > 0}>
                        <Group gap="sm" wrap="wrap" mt="auto">
                            {metaSegments.map((segment, index) => (
                                <Fragment key={index}>
                                    {index > 0 && <Divider orientation="vertical" />}
                                    {segment}
                                </Fragment>
                            ))}
                        </Group>
                    </If>
                </Stack>
                <Button component={Link} to={link} variant="light" size="compact-md" visibleFrom="xs" ms="md" me="xl"
                    style={{ alignSelf: 'center' }}
                    leftSection={<IconReaderText height={16} />}>
                    {t('actions.view')}
                </Button>
            </Group>
        </Paper>
    );
};

LibraryListItem.propTypes = {
    library: PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string,
        description: PropTypes.string,
        language: PropTypes.string,
        public: PropTypes.bool,
        bookCount: PropTypes.number,
        authorCount: PropTypes.number,
        seriesCount: PropTypes.number,
        links: PropTypes.shape({
            image: PropTypes.string,
        }),
    })
}

export default LibraryListItem;
