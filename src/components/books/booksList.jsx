import PropTypes from 'prop-types';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from "react-i18next";

// Local imports
import { useGetBooksQuery } from "@/store/slices/books.api";
import BookCard from './bookCard';
import BookListItem from './bookListItem';
import DataView from '@/components/dataView';
import { updateLinkToBooksPage } from '@/utils';
import SortMenu from '@/components/sortMenu';
import SortDirectionToggle from '@/components/sortDirectionToggle';
import { IconTitle, IconDateCreated, IconSeriesIndex } from '@/components/icon';
//------------------------------

const BooksList = ({
    libraryId,
    query = null,
    author = null,
    category = null,
    series = null,
    authorName = null,
    tagName = null,
    seriesName = null,
    language = null,
    bookShelf = null,
    sortBy = null,
    sortDirection = null,
    favorite = null,
    read = null,
    status,
    pageNumber,
    pageSize,
    showSearch = true,
    showTitle = true,
    searchMode = false,
    defaultView = 'card',
    viewToggleKey = 'books-list-view',
}) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();

    const {
        refetch,
        data: books,
        isError,
        isFetching,
    } = useGetBooksQuery({
        libraryId,
        query,
        author,
        category,
        series,
        authorName,
        tagName,
        seriesName,
        language,
        bookShelf,
        sortBy,
        sortDirection,
        favorite,
        read,
        status,
        pageNumber,
        pageSize,
    }, {
        skip: searchMode && (query == null || query === '') && !authorName && !tagName && !seriesName && !language,
    });

    let bookSortOptions = [{
        label: t('book.title'),
        value: 'title',
        icon: <IconTitle />
    }, {
        label: t('book.dateCreated'),
        value: 'dateCreated',
        icon: <IconDateCreated />
    }];
    if (series) {
        bookSortOptions.push({
            label: t('book.seriesIndex'),
            value: 'seriesIndex',
            icon: <IconSeriesIndex />
        })
    }

    return <DataView
        title={showTitle ? t('header.books') : null}
        emptyText={t('books.empty')}
        dataSource={books}
        isFetching={isFetching}
        isError={isError}
        errorTitle={t('books.error.loading.title')}
        errorDetail={t('books.error.loading.detail')}
        showViewToggle={true}
        defaultView={defaultView}
        viewToggleKey={viewToggleKey}
        cardRender={book => (<BookCard libraryId={libraryId} key={book.id} book={book} />)}
        listItemRender={book => (<BookListItem libraryId={libraryId} key={book.id} book={book} />)}
        onReload={refetch}
        onPageChanged={(index) => navigate(updateLinkToBooksPage(location, {
            pageNumber: index,
            pageSize: pageSize,
        }))}
        showSearch={showSearch && !searchMode}
        searchValue={query}
        onSearchChanged={search => navigate(updateLinkToBooksPage(location, {
            pageNumber: 1,
            query: search,
        }))}
        extraFilters={
            <>
                <SortMenu options={bookSortOptions} value={sortBy} onChange={value => navigate(updateLinkToBooksPage(location, {
                    pageNumber: 1,
                    sortBy: value,
                }))} />
                <SortDirectionToggle value={sortDirection} onChange={dir => navigate(updateLinkToBooksPage(location, {
                    pageNumber: 1,
                    sortDirection: dir,
                }))} />
            </>
        }
        cols={{ base: 1, xs: 2, sm: 2, md: 3, lg: 4, xl: 5 }}
        spacing={{ base: 8, sm: 'md' }}
        verticalSpacing={{ base: 'sm', sm: 'lg' }}
    />;
}

BooksList.propTypes = {
    libraryId: PropTypes.string,
    query: PropTypes.string,
    author: PropTypes.number,
    category: PropTypes.string,
    series: PropTypes.string,
    authorName: PropTypes.string,
    tagName: PropTypes.string,
    seriesName: PropTypes.string,
    language: PropTypes.string,
    bookShelf: PropTypes.number,
    sortBy: PropTypes.string,
    sortDirection: PropTypes.string,
    favorite: PropTypes.string,
    read: PropTypes.string,
    status: PropTypes.string,
    pageNumber: PropTypes.number,
    pageSize: PropTypes.number,
    showSearch: PropTypes.bool,
    showTitle: PropTypes.bool,
    searchMode: PropTypes.bool,
    defaultView: PropTypes.oneOf(['card', 'list']),
    viewToggleKey: PropTypes.string,
}

export default BooksList;
