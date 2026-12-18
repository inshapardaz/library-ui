import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { Anchor, Button, Group, Paper, Stack, Text, rem } from '@mantine/core';

// Local Imports
import { IconReaderImage, IconReaderText } from '@/components/icon';
import shared from '@/components/literatureListItem.module.css';
//-------------------------------------

const ITEM_HEIGHT = rem(64);
const COVER_WIDTH = rem(56);

const BookChapterListItem = ({ libraryId, book, chapter }) => {
    const { t } = useTranslation();

    const base = `/libraries/${libraryId}/books/${book.id}`;
    const start = chapter.startPage ?? chapter.pageNumber;
    const end = chapter.endPage;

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
                    {start != null && end != null && (
                        <Text size="xs" c="dimmed">{t('bookPage.pages', { from: start, to: end })}</Text>
                    )}
                </Stack>
                {start != null && book.pageCount > 0 && (
                    <Anchor component={Link} to={`${base}/read?page=${start}`} size="sm" fw={600} visibleFrom="sm" me="md">
                        <Group gap={4} wrap="nowrap"><IconReaderImage height={16} />{t('bookPage.goToPage', { page: start })}</Group>
                    </Anchor>
                )}
                <Button component={Link} to={`${base}/ebook?chapter=${chapter.chapterNumber}`} variant="light" size="compact-sm" visibleFrom="xs" me="lg"
                    style={{ alignSelf: 'center' }}
                    leftSection={<IconReaderText height={14} />}>
                    {t('bookPage.read')}
                </Button>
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
        startPage: PropTypes.number,
        pageNumber: PropTypes.number,
        endPage: PropTypes.number,
    }),
};

export default BookChapterListItem;
