import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

// Ui Library import
import { Box, Progress } from '@mantine/core';

// Local imports
import { IconBook } from '@/components/icon';
import EntityCard from '@/components/entityCard';
import AuthorsAvatar from '@/components/authors/authorsAvatar';
import FavoriteButton from '@/components/books/favoriteButton';
import BookRemoveFromShelfButton from '@/components/bookShelves/bookRemoveFromShelfButton';
//---------------------------------------

// Reading progress as a percentage, when the API reports it for this reader
const progressOf = (book) => {
    const value = book?.readProgress?.progressValue;
    return typeof value === 'number' ? Math.max(0, Math.min(100, value)) : null;
};

// A book as a cover with its title, authors and reading progress underneath, using the same
// tinted-tile card as authors/series/periodicals. Details such as page counts and the
// description live on the book page.
// width fixes the cover's footprint in px so an oversized cover image never grows the card;
// left unset, the card fills its container (e.g. a grid cell) instead.
const BookCard = ({ libraryId, book, width }) => {
    const { t } = useTranslation();
    const href = `/libraries/${libraryId}/books/${book.id}`;
    const authors = book.authors ?? [];
    const progress = progressOf(book);

    return (
        <EntityCard
            to={href}
            name={book.title}
            image={book.links?.image}
            icon={<IconBook width={44} />}
            aspect="2 / 3"
            width={width}
            nameLines={1}
            nameTooltip
            overlay={<FavoriteButton book={book} size={18} />}
            meta={
                <>
                    {authors.length > 0 && (
                        <Box mt="xs"><AuthorsAvatar libraryId={libraryId} authors={authors} size="xs" /></Box>
                    )}
                    {progress !== null && (
                        <Progress value={progress} size={3} mt={6} aria-label={t('book.progress', { value: Math.round(progress) })} />
                    )}
                    {book.links?.remove_book_from_bookshelf != null && (
                        <BookRemoveFromShelfButton book={book} t={t} />
                    )}
                </>
            } />
    );
};

BookCard.propTypes = {
    libraryId: PropTypes.string,
    width: PropTypes.number,
    book: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        authors: PropTypes.array,
        readProgress: PropTypes.shape({
            progressValue: PropTypes.number,
        }),
        links: PropTypes.shape({
            image: PropTypes.string,
            remove_book_from_bookshelf: PropTypes.string
        })
    })
};

export default BookCard
