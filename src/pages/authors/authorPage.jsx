import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// UI library imports
import {
    Box,
    Card,
    Container,
    Flex,
    Group,
    Paper,
    Stack,
    Tabs,
    Text,
    useMantineTheme
} from '@mantine/core';

// Local imports
import { SortDirection } from "@/models";
import { useGetAuthorQuery } from '@/store/slices/authors.api';
import { IconNames, IconBooks, IconWritings, IconPoetries, IconAuthor, IconReaderText } from '@/components/icon';
import PageHeader, { PageHeaderSkeleton } from '@/components/pageHeader';
import PageContent from '@/components/pageContent';
import ShareButton from '@/components/detail/shareButton';
import { updateLinkToAuthorPage } from '@/utils';
import BooksList from "@/components/books/booksList";
import WritingsList from "@/components/writings/writingsList";
import PoetryList from "@/components/poetry/poetryList";
import Img from '@/components/img';
import Error from '@/components/error';
import classes from './authorPage.module.css';
import sidebarClasses from '@/components/explore/exploreSidebar.module.css';

//------------------------------------------------------

const AuthorPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { libraryId, authorId } = useParams();
    const theme = useMantineTheme();
    const [searchParams] = useSearchParams();
    const query = searchParams.get("query");
    const sortBy = searchParams.get("sortBy") ?? "name";
    const sortDirection = searchParams.get("sortDirection") ?? SortDirection.Ascending;
    const pageNumber = parseInt(searchParams.get("pageNumber") ?? "1");
    const pageSize = parseInt(searchParams.get("pageSize") ?? "12");
    const selectedTab = searchParams.get("tab") ?? "books";
    const {
        data: author,
        error: errorLoadingAuthor,
        isFetching: loadingAuthor,
        refetch
    } = useGetAuthorQuery({
        libraryId,
        authorId
    });

    const onTabChanged = (value) => {
        navigate(updateLinkToAuthorPage(location, {
            tab: value,
            pageNumber: 1,
            query: ""
        }))
    };

    if (loadingAuthor) {
        return (<Container my="md">
            <PageHeaderSkeleton />
        </Container>);
    }

    if (errorLoadingAuthor) {
        return (<Container fluid mt="sm">
            <Error title={t('authors.error.loading.title')}
                detail={t('authors.error.loading.detail')}
                onRetry={refetch} />
        </Container>)
    }

    return (<Container fluid>
        <PageHeader
            title={author.name}
            defaultIcon={IconNames.Author}
            breadcrumbs={[
                { title: t('header.home'), href: `/libraries/${libraryId}`, icon: IconNames.Home },
                { title: t('header.authors'), href: `/libraries/${libraryId}/explore/authors`, icon: IconNames.Author },
            ]}
            cornerAction={<ShareButton title={author.name} />} />

        <PageContent>
            <Flex gap="xl" align="flex-start" px="lg" py="md">
                <Box visibleFrom="md" w={280} style={{ flexShrink: 0 }}>
                    <Stack gap="xl">
                        {author?.links?.image && (
                            <Box className={classes.cover}>
                                <Img src={author.links?.image} alt={author.name}
                                    fallback={<IconAuthor width={56} style={{ color: 'var(--mantine-color-accent-4)' }} />}
                                    w="100%" h="100%" fit="cover" />
                            </Box>
                        )}
                        {author.description && (
                            <Paper withBorder radius="md" className={sidebarClasses.card}>
                                <Group gap="xs" className={sidebarClasses.header}>
                                    <IconReaderText height={18} />
                                    <Text fw={700}>{t('bookPage.description')}</Text>
                                </Group>
                                <Text size="sm" p="md" style={{ lineHeight: 1.7 }}>{author.description}</Text>
                            </Paper>
                        )}
                    </Stack>
                </Box>
                <Stack gap="xl" style={{ flex: 1, minWidth: 0 }}>
                    <Card withBorder>
                        <Tabs keepMounted={false} value={selectedTab} onChange={onTabChanged}>
                            <Tabs.List>
                                <Tabs.Tab value="books" leftSection={<IconBooks height={16} style={{ color: theme.colors.dark[2] }} />}>
                                    {t('author.booksTabLabel', { count: author.bookCount })}
                                </Tabs.Tab>
                                <Tabs.Tab value="writings" leftSection={<IconWritings height={16} style={{ color: theme.colors.dark[2] }} />}>
                                    {t('author.writingsTabLabel', { count: author.articleCount })}
                                </Tabs.Tab>
                                <Tabs.Tab value="poetry" leftSection={<IconPoetries height={16} style={{ color: theme.colors.dark[2] }} />}>
                                    {t('author.poetryTabLabel', { count: author.poetryCount })}
                                </Tabs.Tab>
                            </Tabs.List>
                            <Tabs.Panel value="books">
                                <Box mt="md">
                                    <BooksList libraryId={libraryId} author={author?.id} query={query} sortBy={sortBy}
                                        sortDirection={sortDirection} pageNumber={pageNumber} pageSize={pageSize}
                                        showSearch showTitle={false} />
                                </Box>
                            </Tabs.Panel>
                            <Tabs.Panel value="writings">
                                <Box mt="md">
                                    <WritingsList libraryId={libraryId} author={author?.id} query={query} sortBy={sortBy}
                                        sortDirection={sortDirection} pageNumber={pageNumber} pageSize={pageSize}
                                        showSearch showTitle={false} />
                                </Box>
                            </Tabs.Panel>
                            <Tabs.Panel value="poetry">
                                <Box mt="md">
                                    <PoetryList libraryId={libraryId} author={author?.id} query={query} sortBy={sortBy}
                                        sortDirection={sortDirection} pageNumber={pageNumber} pageSize={pageSize}
                                        showSearch showTitle={false} />
                                </Box>
                            </Tabs.Panel>
                        </Tabs>
                    </Card>
                </Stack>
            </Flex>
        </PageContent>
    </Container>);
}

export default AuthorPage;
