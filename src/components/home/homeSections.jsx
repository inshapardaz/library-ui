import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

// Ui Library imports
import { Box, Stack, Title } from '@mantine/core';

// Local imports
import { SortDirection } from '@/models';
import { useGetArticlesQuery } from '@/store/slices/articles.api';
import { useGetAuthorsQuery } from '@/store/slices/authors.api';
import { useGetPeriodicalsQuery } from '@/store/slices/periodicals.api';
import WritingCard from '@/components/writings/writingCard';
import PoetryCard from '@/components/poetry/poetryCard';
import AuthorCard from '@/components/authors/authorCard';
import PeriodicalCard from '@/components/periodicals/periodicalCard';
import CategoryChips from '@/components/explore/categoryChips';
import CarouselSection from './carouselSection';

//------------------------------

const latest = { sortBy: 'dateCreated', sortDirection: SortDirection.Descending, pageSize: 10 };

// Each of these is one tab's content on the library home page (see library.jsx). No title of its
// own - the tab itself is already labelled - just a "view all" link and the carousel.
export const LatestWritings = ({ libraryId }) => {
    const result = useGetArticlesQuery({ libraryId, type: 'writing', ...latest });
    return (
        <CarouselSection
            viewAllTo={`/libraries/${libraryId}/explore/writings?sortBy=dateCreated&sortDirection=descending`}
            result={result}
            divider={false}
            render={(writing) => <WritingCard libraryId={libraryId} writing={writing} />} />
    );
};

export const LatestPoetry = ({ libraryId }) => {
    const result = useGetArticlesQuery({ libraryId, type: 'poetry', ...latest });
    return (
        <CarouselSection
            viewAllTo={`/libraries/${libraryId}/explore/poetry?sortBy=dateCreated&sortDirection=descending`}
            result={result}
            divider={false}
            render={(poetry) => <PoetryCard libraryId={libraryId} poetry={poetry} />} />
    );
};

export const FeaturedAuthors = ({ libraryId }) => {
    const result = useGetAuthorsQuery({ libraryId, sortBy: 'bookCount', sortDirection: SortDirection.Descending, pageSize: 10 });
    return (
        <CarouselSection
            viewAllTo={`/libraries/${libraryId}/explore/authors`}
            result={result}
            divider={false}
            slideSize="auto"
            render={(author) => <AuthorCard libraryId={libraryId} author={author} width={200} />} />
    );
};

export const LatestPeriodicals = ({ libraryId }) => {
    const result = useGetPeriodicalsQuery({ libraryId, ...latest });
    return (
        <CarouselSection
            viewAllTo={`/libraries/${libraryId}/explore/periodicals?sortBy=dateCreated&sortDirection=descending`}
            result={result}
            divider={false}
            render={(periodical) => <PeriodicalCard libraryId={libraryId} periodical={periodical} />} />
    );
};

export const BrowseByCategory = ({ libraryId }) => {
    const { t } = useTranslation();
    return (
        <Box>
            <Stack>
                <Title order={4}>{t('homePage.browseByCategory')}</Title>
                <CategoryChips libraryId={libraryId} type="books"
                    to={(category) => `/libraries/${libraryId}/explore/books?category=${category.id}`} />
            </Stack>
        </Box>
    );
};

const sectionProps = { libraryId: PropTypes.string.isRequired };
LatestWritings.propTypes = sectionProps;
LatestPoetry.propTypes = sectionProps;
FeaturedAuthors.propTypes = sectionProps;
LatestPeriodicals.propTypes = sectionProps;
BrowseByCategory.propTypes = sectionProps;
