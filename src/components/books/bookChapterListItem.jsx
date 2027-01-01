import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { Button, Group, Paper, Stack, Text, rem } from '@mantine/core';

// Local Imports
import { IconReaderImage, IconReaderText } from '@/components/icon';
import If from '@/components/if';
import shared from '@/components/literatureListItem.module.css';
//-------------------------------------

const ITEM_HEIGHT = rem(64);
const COVER_WIDTH = rem(56);

const BookChapterListItem = ({ libraryId, book, chapter }) => {
    const { t } = useTranslation();

    const base = `/libraries/${libraryId}/books/${book.id}`;

    // Prefer the chapter's own typed content; if it has none but scanned
    // pages have been assigned to it, read those instead (opening on the
    // chapter's first page), rather than linking to an empty text reader.
    const hasChapterContent = chapter.contents?.length > 0;
    const hasChapterPages = chapter.firstPageIndex != null;
    const readLink = hasChapterContent
        ? `${base}/ebook?chapter=${chapter.chapterNumber}`
        : hasChapterPages
            ? `${base}/ebook?format=pages&chapterId=${chapter.id}`
            : null;
    const readIcon = hasChapterContent ? <IconReaderText height={14} /> : <IconReaderImage height={14} />;

    return (
        <Paper withBorder radius="md" className={shared.item} style={{ height: ITEM_HEIGHT }}>
            <Group gap="md" wrap="nowrap" align="stretch" className={shared.row}>
                <div className={shared.cover} style={{ width: COVER_WIDTH }}>
                    <div className={shared.coverFallback}>
                        <Text fw={700} fz="lg">{chapter.chapterNumber}</Text>
                    </div>
                </div>
                <Stack gap={2} justify="center" style={{ flex: 1, minWidth: 0 }}>
                    <Text fw={600} truncate="end">{chapter.title}</Text>
                </Stack>
                <If condition={readLink}>
                    <Button component={Link} to={readLink} variant="light" size="compact-sm" visibleFrom="xs" me="lg"
                        style={{ alignSelf: 'center' }}
                        leftSection={readIcon}>
                        {t('bookPage.read')}
                    </Button>
                </If>
            </Group>
        </Paper>
    );
};

BookChapterListItem.propTypes = {
    libraryId: PropTypes.string,
    book: PropTypes.shape({
        id: PropTypes.number,
        pageCount: PropTypes.number,
    }),
    chapter: PropTypes.shape({
        id: PropTypes.number,
        chapterNumber: PropTypes.number,
        title: PropTypes.string,
        firstPageIndex: PropTypes.number,
        contents: PropTypes.arrayOf(PropTypes.object),
    }),
};

export default BookChapterListItem;
