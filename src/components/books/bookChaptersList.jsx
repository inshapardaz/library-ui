import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

// UI library imports
import { Center, Skeleton, Stack, Text } from '@mantine/core';

// Local imports
import { useGetBookChaptersQuery } from '@/store/slices/books.api';
import Error from '@/components/error';
import BookChapterListItem from './bookChapterListItem';
import ListTitle from '@/components/listTitle';
//------------------------------------------------------

// The book's chapters as rows: number, title and page range, a "Read as EPUB" button and, when
// the book has scanned pages and the chapter knows where it starts, a "Go to page" link.
const BookChaptersList = ({ libraryId, book, isLoading }) => {
    const { t } = useTranslation();
    const {
        data: chapters,
        error: errorLoadingChapters,
        isFetching: loadingChapters,
        refetch
    } = useGetBookChaptersQuery({
        libraryId,
        bookId: book?.id
    }, { skip: isLoading === false || !libraryId || book === null || book?.id === null });

    const title = <ListTitle title={t('bookPage.chapters')} />;

    if (isLoading === true || loadingChapters) {
        return (<Stack gap="sm">
            {title}
            {Array(6).fill(1).map((_, index) => <Skeleton key={index} height={64} radius="md" />)}
        </Stack>);
    }
    if (errorLoadingChapters) {
        return (<Stack gap="sm">
            {title}
            <Error title={t('book.error.loading.title')}
                detail={t('book.error.loading.detail')}
                onRetry={refetch} />
        </Stack>);
    }

    if (!chapters || !chapters.data || chapters.data.length < 1) {
        return (<Stack gap="sm">
            {title}
            <Center h={100}><Text>{t('book.chapterCount', { count: 0 })}</Text></Center>
        </Stack>);
    }

    return (
        <Stack gap="sm">
            {title}
            {chapters.data.map((chapter) => (
                <BookChapterListItem key={chapter.id} libraryId={libraryId} book={book} chapter={chapter} />
            ))}
        </Stack>
    );
}

BookChaptersList.propTypes = {
    libraryId: PropTypes.string,
    book: PropTypes.shape({
        id: PropTypes.number,
        pageCount: PropTypes.number,
    }),
    isLoading: PropTypes.object
};

export default BookChaptersList;
