import { useContext, useState } from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

// UI library import
import { Container, Stack, Tabs } from "@mantine/core";

// Local imports
import { LibraryContext } from "@/contexts";
import PageHeader, { PageHeaderSkeleton } from "@/components/pageHeader";
import PageContent from "@/components/pageContent";
import { IconNames } from "@/components/icon";
import LatestBooks from "@/components/books/latestBooks";
import LastReadBooks from "@/components/books/lastReadBooks";
import SignInPrompt from "@/components/home/signInPrompt";
import { LatestWritings, LatestPoetry, LatestPeriodicals, FeaturedAuthors, BrowseByCategory } from "@/components/home/homeSections";
import { SortDirection } from "@/models";
import { useGetArticlesQuery } from "@/store/slices/articles.api";
import { useGetAuthorsQuery } from "@/store/slices/authors.api";
import { useGetPeriodicalsQuery } from "@/store/slices/periodicals.api";
//---------------------------------------------

const latest = { sortBy: 'dateCreated', sortDirection: SortDirection.Descending, pageSize: 10 };
const hasItems = (result) => (result.data?.data?.length ?? 0) > 0;

// Library Home: a discovery page that is useful to anonymous visitors, with "continue reading"
// for signed-in readers and a sign-in prompt in its place for everyone else. Laid out as tabs by
// content type, like My Library (see myLibrary/index.jsx) - Books always shows, the rest only
// when the library actually has that kind of content, same args as the matching section below
// so this is a cache read rather than an extra request.
const LibraryPage = () => {
    const { t } = useTranslation();
    const { libraryId } = useParams();
    const { library, error } = useContext(LibraryContext) ?? {};
    const user = useSelector((state) => state.auth.user);
    const [tab, setTab] = useState('books');

    const writings = useGetArticlesQuery({ libraryId, type: 'writing', ...latest });
    const poetry = useGetArticlesQuery({ libraryId, type: 'poetry', ...latest });
    const authors = useGetAuthorsQuery({ libraryId, sortBy: 'bookCount', sortDirection: SortDirection.Descending, pageSize: 10 });
    const periodicals = useGetPeriodicalsQuery({ libraryId, ...latest });

    if (!library && !error) {
        return (<Container my="md"><PageHeaderSkeleton /></Container>);
    }

    const tabs = [
        { key: 'books', label: t('header.books') },
        hasItems(writings) && { key: 'writings', label: t('header.writings') },
        hasItems(poetry) && { key: 'poetry', label: t('header.poetry') },
        hasItems(authors) && { key: 'authors', label: t('header.authors') },
        hasItems(periodicals) && { key: 'periodicals', label: t('header.periodicals') },
    ].filter(Boolean);
    const activeTab = tabs.some((item) => item.key === tab) ? tab : 'books';

    return (
        <Container fluid>
            <PageHeader title={library?.name} subTitle={library?.description} defaultIcon={IconNames.Library} />
            <PageContent>
                <Stack mx="md" gap="md">
                    <Tabs value={activeTab} onChange={setTab}>
                        <Tabs.List style={{ flexWrap: 'nowrap', overflowX: 'auto' }}>
                            {tabs.map((item) => (
                                <Tabs.Tab key={item.key} value={item.key}>{item.label}</Tabs.Tab>
                            ))}
                        </Tabs.List>
                    </Tabs>
                    {activeTab === 'books' && (
                        <Stack gap="md">
                            {user ? <LastReadBooks libraryId={libraryId} /> : <SignInPrompt />}
                            <LatestBooks libraryId={libraryId} />
                            <BrowseByCategory libraryId={libraryId} />
                        </Stack>
                    )}
                    {activeTab === 'writings' && <LatestWritings libraryId={libraryId} />}
                    {activeTab === 'poetry' && <LatestPoetry libraryId={libraryId} />}
                    {activeTab === 'authors' && <FeaturedAuthors libraryId={libraryId} />}
                    {activeTab === 'periodicals' && <LatestPeriodicals libraryId={libraryId} />}
                </Stack>
            </PageContent>
        </Container>);
}

export default LibraryPage;
