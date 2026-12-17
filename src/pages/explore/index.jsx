import { useTranslation } from "react-i18next";
import { Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";

// Ui library imports
import { Box, Container, Flex, Stack, Tabs } from "@mantine/core";

// Local Import
import { SortDirection } from "@/models";
import { EXPLORE_TYPES } from "@/utils/legacyRedirects";
import CategoryChips from "@/components/explore/categoryChips";
import ExploreSidebar from "@/components/explore/exploreSidebar";
import { hasExploreSidebar } from "@/components/explore/exploreTypes";
import BooksList from "@/components/books/booksList";
import WritingsList from "@/components/writings/writingsList";
import PoetryList from "@/components/poetry/poetryList";
import PeriodicalsList from "@/components/periodicals/periodicalsList";
import AuthorsList from "@/components/authors/authorsList";
import SeriesList from "@/components/series/seriesList";
import PageHeader from "@/components/pageHeader";
import PageContent from "@/components/pageContent";
import { IconNames, Icon } from '@/components/icon';
// -----------------------------------------

const TAB_ICONS = {
    books: IconNames.Books,
    writings: IconNames.Writings,
    poetry: IconNames.Poetry,
    periodicals: IconNames.Periodicals,
    authors: IconNames.Authors,
    series: IconNames.Series,
};

const TAB_LABEL_KEYS = {
    books: 'header.books',
    writings: 'header.writings',
    poetry: 'header.poetry',
    periodicals: 'header.periodicals',
    authors: 'header.authors',
    series: 'header.series',
};

// Types whose list can be narrowed by category
const CATEGORY_TYPES = ['books', 'writings', 'poetry', 'periodicals'];

// One page for every content type. The active type is the :type path segment and every filter
// is a query parameter, so any view is linkable and the back button restores it. On wide
// screens the header navigation and the sidebar replace the tab strip and the category chips,
// which stay for narrower screens.
const ExplorePage = () => {
    const { t } = useTranslation();
    const { libraryId, type } = useParams();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    if (!EXPLORE_TYPES.includes(type)) {
        return <Navigate to={`/libraries/${libraryId}/explore/books`} replace />;
    }

    const query = searchParams.get("query");
    const category = searchParams.get("category");
    const frequency = searchParams.get("frequency");
    const favorite = searchParams.get("favorite");
    const read = searchParams.get("read");
    const sortBy = searchParams.get("sortBy") ?? (type === 'periodicals' ? "title" : "name");
    const sortDirection = searchParams.get("sortDirection") ?? SortDirection.Ascending;
    const pageNumber = parseInt(searchParams.get("pageNumber") ?? "1", 10);
    const pageSize = parseInt(searchParams.get("pageSize") ?? "12", 10);

    // Sets (or, with an empty value, clears) one filter and goes back to the first page
    const setParam = (key, value) => {
        const next = new URLSearchParams(searchParams);
        if (value === null || value === undefined || value === '') next.delete(key); else next.set(key, value);
        next.delete('pageNumber');
        setSearchParams(next);
    };

    // Favorite and read-history are mutually exclusive with each other (and reset on "All").
    const setExclusiveParam = (key, value) => {
        const next = new URLSearchParams(searchParams);
        const other = key === 'favorite' ? 'read' : 'favorite';
        if (value) next.set(key, 'true'); else next.delete(key);
        next.delete(other);
        next.delete('pageNumber');
        setSearchParams(next);
    };

    const common = { libraryId, query, sortBy, sortDirection, pageNumber, pageSize, showSearch: !['books', 'writings', 'poetry', 'authors', 'periodicals'].includes(type) };
    // Favorite/read-history filtering is only wired up for books, writings and poetry.
    const literatureFilter = { favorite, read };

    const lists = {
        books: <BooksList {...common} {...literatureFilter} showTitle={false} defaultView="list"
            author={searchParams.get("author")}
            category={category}
            bookShelf={searchParams.get("bookShelf")}
            series={searchParams.get("series")}
            status={searchParams.get("status")} />,
        writings: <WritingsList {...common} {...literatureFilter} showTitle={false}
            author={searchParams.get("author")}
            category={category} />,
        poetry: <PoetryList {...common} {...literatureFilter} showTitle={false}
            author={searchParams.get("author")}
            category={category} />,
        periodicals: <PeriodicalsList {...common} showTitle={false}
            category={category}
            frequency={frequency} />,
        authors: <AuthorsList {...common}
            authorType={searchParams.get("authorType")} showTypeToggle={false} />,
        series: <SeriesList {...common} />,
    };

    const sidebar = hasExploreSidebar(type) && (
        <ExploreSidebar
            libraryId={libraryId}
            type={type}
            category={category}
            onCategory={(value) => setParam('category', value)}
            query={query}
            onQuery={(value) => setParam('query', value)}
            frequency={frequency}
            onFrequency={(value) => setParam('frequency', value)}
            favorite={favorite}
            onFavorite={(value) => setExclusiveParam('favorite', value)}
            read={read}
            onRead={(value) => setExclusiveParam('read', value)}
            authorType={searchParams.get("authorType")}
            onAuthorType={(value) => setParam('authorType', value)} />
    );

    return (
        <Container fluid>
            <PageHeader
                title={t(TAB_LABEL_KEYS[type])}
                defaultIcon={TAB_ICONS[type]}
                breadcrumbs={[
                    { title: t('header.home'), href: `/libraries/${libraryId}` },
                    { title: t(TAB_LABEL_KEYS[type]), href: `/libraries/${libraryId}/explore/${type}` },
                ]} />

            <PageContent>
                <Stack px="lg" py="md">
                    <Stack gap="md" hiddenFrom="md">
                        <Tabs value={type} onChange={(value) => navigate(`/libraries/${libraryId}/explore/${value}`)}>
                            <Tabs.List style={{ flexWrap: 'nowrap', overflowX: 'auto' }}>
                                {EXPLORE_TYPES.map((tab) => (
                                    <Tabs.Tab key={tab} value={tab} leftSection={<Icon name={TAB_ICONS[tab]} height="18px" />}>
                                        {t(TAB_LABEL_KEYS[tab])}
                                    </Tabs.Tab>
                                ))}
                            </Tabs.List>
                        </Tabs>
                        {CATEGORY_TYPES.includes(type) && (
                            <CategoryChips libraryId={libraryId} type={type} selected={category}
                                onSelect={(id) => setParam('category', id)} />
                        )}
                    </Stack>

                    <Flex gap="xl" align="flex-start">
                        {sidebar && <Box visibleFrom="md" w={280} style={{ flexShrink: 0 }}>{sidebar}</Box>}
                        <Stack gap="xl" style={{ flex: 1, minWidth: 0 }}>
                            {lists[type]}
                        </Stack>
                    </Flex>
                </Stack>
            </PageContent>
        </Container>
    );
};

export default ExplorePage;
