import PropTypes from 'prop-types';
import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { Badge, Box, Button, Divider, Group, Paper, Progress, Stack, Text, Tooltip, useMantineTheme } from '@mantine/core';

// Local Imports
import AuthorsAvatar from '@/components/authors/authorsAvatar';
import { IconBook, IconPages, IconChapters, IconSeries, IconLanguage, IconReaderImage, IconReaderText, IconFileEpub, IconFilePdf, IconFileMarkdown } from '@/components/icon';
import IconText from '@/components/iconText';
import FavoriteButton from './favoriteButton';
import If from '@/components/if';
import BookFormat from '@/models/bookFormat';
import BookRemoveFromShelfButton from '@/components/bookShelves/bookRemoveFromShelfButton';
import shared from '@/components/literatureListItem.module.css';
import classes from './bookListItem.module.css';
//-------------------------------------

// Reading progress as a percentage, when the API reports it for this reader
const progressOf = (book) => {
    const value = book?.readProgress?.progressValue;
    return typeof value === 'number' ? Math.max(0, Math.min(100, value)) : null;
};

const BookListItem = ({ libraryId, book }) => {
    const { t } = useTranslation();
    const theme = useMantineTheme();
    const [imgError, setImgError] = useState(false);

    const icon = <IconBook width={40} style={{ color: theme.colors.dark[1] }} />;
    const progress = progressOf(book);
    const link = `/libraries/${libraryId}/books/${book.id}`;
    const categories = book.categories ?? [];
    const hasPages = book.pageCount > 0;
    const hasChapters = book.chapterCount > 0;
    const hasRemove = book.links?.remove_book_from_bookshelf != null;

    // The kinds of files this book is readable as, shown as icons on the metadata row's trailing
    // side - same availability checks as the Read button's format menu.
    const contents = book.contents ?? [];
    const formatIcons = [
        (contents.some((c) => c.mimeType === BookFormat.Epub) || hasChapters) && {
            key: 'epub', label: t('book.actions.read.asEpub'), icon: <IconFileEpub height={16} />,
        },
        contents.some((c) => c.mimeType === BookFormat.Pdf) && {
            key: 'pdf', label: t('book.actions.read.asPdf'), icon: <IconFilePdf height={16} />,
        },
        contents.some((c) => [BookFormat.Markdown, BookFormat.Text, BookFormat.Html].includes(c.mimeType)) && {
            key: 'markdown', label: t('book.actions.read.asMarkdown'), icon: <IconFileMarkdown height={16} />,
        },
        hasPages && { key: 'pages', label: t('book.actions.read.asPages'), icon: <IconReaderImage height={16} /> },
    ].filter(Boolean);

    // One line of badges/pills, in this order: chapter count, page count (both hidden when
    // zero/absent), language, series, categories, then the remove-from-shelf action -
    // each separated by a divider, none shown when empty.
    const metaSegments = [
        hasChapters && (
            <IconText key="chapters" size="sm" tooltip={t('book.chapterCount', { count: book.chapterCount })}
                icon={<IconChapters height={16} style={{ color: theme.colors.dark[2] }} />} text={book.chapterCount} />
        ),
        hasPages && (
            <IconText key="pages" size="sm" tooltip={t('book.pageCount', { count: book.pageCount })}
                icon={<IconPages height={16} style={{ color: theme.colors.dark[2] }} />} text={book.pageCount} />
        ),
        book.language && (
            <IconText key="language" size="sm" icon={<IconLanguage height={16} style={{ color: theme.colors.dark[2] }} />} text={t(`languages.${book.language}`)} />
        ),
        book.seriesName && (
            <IconText key="series" size="sm" icon={<IconSeries height={16} style={{ color: theme.colors.dark[2] }} />}
                text={book.seriesIndex != null
                    ? t('book.series.seriesAndIndexDash', { index: book.seriesIndex, name: book.seriesName })
                    : book.seriesName} />
        ),
        categories.length > 0 && (
            <Group key="categories" gap={6} wrap="nowrap">
                {categories.map((category) => (
                    <Badge key={category.id} component={Link}
                        to={`/libraries/${libraryId}/explore/books?category=${category.id}`}
                        variant="light" color="gray" size="sm" style={{ cursor: 'pointer' }}>
                        {category.name}
                    </Badge>
                ))}
            </Group>
        ),
        hasRemove && <BookRemoveFromShelfButton key="remove" book={book} t={t} />,
    ].filter(Boolean);

    return (
        <Paper withBorder radius="md" className={shared.item}>
            <Group gap="md" wrap="nowrap" align="stretch" className={shared.row}>
                <div className={shared.cover}>
                    <If condition={book.links?.image && !imgError} elseChildren={<div className={shared.coverFallback}>{icon}</div>}>
                        <img src={book?.links?.image} alt="" loading="lazy" onError={() => setImgError(true)} className={shared.coverImage} />
                    </If>
                </div>
                <Stack gap={6} py="md" style={{ flex: 1, minWidth: 0 }}>
                    <Group gap="xs" wrap="nowrap" justify="flex-start">
                        <Text component={Link} to={link} truncate="end" fw={700} size="lg" maw="85%">{book.title}</Text>
                        <FavoriteButton book={book} size={20} />
                    </Group>
                    <Box visibleFrom="sm" className={shared.description}>
                        {book?.description && (
                            <Tooltip label={book.description} withArrow>
                                <Text size="sm" c="dimmed" lineClamp={2}>
                                    {book.description}
                                </Text>
                            </Tooltip>
                        )}
                    </Box>
                    <Stack gap={6} mt="auto">
                        <Box visibleFrom="sm"><AuthorsAvatar libraryId={libraryId} authors={book?.authors} showNames /></Box>
                        <Box hiddenFrom="sm"><AuthorsAvatar libraryId={libraryId} authors={book?.authors} /></Box>
                        <If condition={metaSegments.length > 0 || formatIcons.length > 0}>
                            <Group justify="space-between" wrap="wrap" gap="sm">
                                <Group gap="sm" wrap="wrap">
                                    {metaSegments.map((segment, index) => (
                                        <Fragment key={index}>
                                            {index > 0 && <Divider orientation="vertical" />}
                                            {segment}
                                        </Fragment>
                                    ))}
                                </Group>
                                <If condition={formatIcons.length > 0}>
                                    <Group gap={6} wrap="nowrap">
                                        {formatIcons.map((format) => (
                                            <Tooltip key={format.key} label={format.label} withArrow>
                                                <span style={{ color: 'var(--mantine-color-dark-2)', display: 'flex' }}>{format.icon}</span>
                                            </Tooltip>
                                        ))}
                                    </Group>
                                </If>
                            </Group>
                        </If>
                    </Stack>
                </Stack>
                <Button component={Link} to={link} variant="light" size="compact-md" visibleFrom="xs" ms="md" me="xl"
                    style={{ alignSelf: 'center' }}
                    leftSection={<IconReaderText height={16} />}>
                    {t('actions.view')}
                </Button>
            </Group>
            {progress !== null && (
                <Progress value={progress} size={3} radius={0} className={classes.progress}
                    aria-label={t('book.progress', { value: Math.round(progress) })} />
            )}
        </Paper>
    )
}

BookListItem.propTypes = {
    libraryId: PropTypes.string,
    book: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        description: PropTypes.string,
        authors: PropTypes.array,
        readProgress: PropTypes.shape({
            progressValue: PropTypes.number,
        }),
        pageCount: PropTypes.number,
        chapterCount: PropTypes.number,
        seriesName: PropTypes.string,
        seriesIndex: PropTypes.number,
        language: PropTypes.string,
        contents: PropTypes.arrayOf(PropTypes.shape({
            mimeType: PropTypes.string,
        })),
        categories: PropTypes.arrayOf(PropTypes.shape({
            id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
            name: PropTypes.string,
        })),
        links: PropTypes.shape({
            image: PropTypes.string,
            remove_book_from_bookshelf: PropTypes.string
        })
    })
}

export default BookListItem;
