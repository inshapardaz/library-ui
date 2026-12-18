import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// UI library imports
import { Box, CloseButton, Container, Flex, Group, Paper, Stack, Text, TextInput } from '@mantine/core';

// Local imports
import { SortDirection } from "@/models";
import { updateLinkToBooksPage } from '@/utils';
import { useGetSeriesByIdQuery } from '@/store/slices/series.api';
import { IconNames, IconBooks, IconSearch, IconSeries, IconReaderText, IconSliders } from '@/components/icon';
import PageHeader, { PageHeaderSkeleton } from '@/components/pageHeader';
import PageContent from '@/components/pageContent';
import ShareButton from '@/components/detail/shareButton';
import BooksList from "@/components/books/booksList";
import IconText from "@/components/iconText";
import Img from '@/components/img';
import Error from '@/components/error';
import If from "@/components/if";
import classes from './seriesPage.module.css';
import sidebarClasses from '@/components/explore/exploreSidebar.module.css';
//------------------------------------------------------

const SeriesPage = () => {
    const { libraryId, seriesId } = useParams();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const query = searchParams.get("query");

    // Controlled so the clear button can appear as soon as there's text, not only once the
    // search is committed - mirrors ExploreSidebar's search box.
    const [searchText, setSearchText] = useState(query ?? '');
    useEffect(() => { setSearchText(query ?? ''); }, [query]);

    const onQuery = (value) => navigate(updateLinkToBooksPage(location, {
        pageNumber: 1,
        query: value,
    }));
    const sortDirection = searchParams.get("sortDirection") ?? SortDirection.Ascending;
    const pageNumber = searchParams.get("pageNumber") ?? 1;
    const pageSize = searchParams.get("pageSize") ?? 12;
    const {
        data: series,
        error: errorLoadingSeries,
        isFetching: loadingSeries,
        refetch
    } = useGetSeriesByIdQuery({
        libraryId,
        seriesId
    });

    if (loadingSeries) {
        return (<Container my="md">
            <PageHeaderSkeleton />
        </Container>);
    }

    if (errorLoadingSeries) {
        return (<Container fluid mt="sm">
            <Error title={t('series.error.loading.title')}
                detail={t('series.error.loading.detail')}
                onRetry={refetch} />
        </Container>)
    }

    return (<Container fluid>
        <PageHeader
            title={series.name}
            defaultIcon={IconNames.Series}
            inlineSubTitle
            subTitle={
                <If condition={series.bookCount > 0}>
                    <IconText icon={<IconBooks height={16} style={{ color: 'var(--mantine-color-dark-2)' }} />} text={t('series.bookCount', { count: series.bookCount })} />
                </If>
            }
            breadcrumbs={[
                { title: t('header.home'), href: `/libraries/${libraryId}`, icon: IconNames.Home },
                { title: t('header.series'), href: `/libraries/${libraryId}/explore/series`, icon: IconNames.Series },
            ]}
            cornerAction={<ShareButton title={series.name} />} />

        <PageContent>
            <Flex gap="xl" align="flex-start" px="lg" py="md">
                <Box visibleFrom="md" w={280} style={{ flexShrink: 0 }}>
                    <Stack gap="xl">
                        {series.links?.image && (
                            <Box className={classes.cover}>
                                <Img src={series.links?.image} alt={series.name}
                                    fallback={<IconSeries width={56} style={{ color: 'var(--mantine-color-accent-4)' }} />}
                                    w="100%" h="100%" fit="cover" />
                            </Box>
                        )}
                        <Paper withBorder radius="md" className={sidebarClasses.card}>
                            <Stack gap="sm" className={sidebarClasses.header}>
                                <Group gap="xs">
                                    <IconSliders height={18} />
                                    <Text fw={700}>{t('exploreSidebar.filters')}</Text>
                                </Group>
                                <TextInput
                                    value={searchText}
                                    placeholder={t('exploreSidebar.searchPlaceholderTitle')}
                                    leftSection={<IconSearch height={16} />}
                                    aria-label={t('exploreSidebar.search')}
                                    onChange={(event) => setSearchText(event.currentTarget.value)}
                                    onKeyDown={(event) => { if (event.key === 'Enter') onQuery(event.currentTarget.value); }}
                                    onBlur={(event) => { if (event.currentTarget.value !== (query ?? '')) onQuery(event.currentTarget.value); }}
                                    rightSection={searchText && (
                                        <CloseButton onClick={() => { setSearchText(''); onQuery(''); }} aria-label={t('actions.close')} />
                                    )} />
                            </Stack>
                        </Paper>
                        {series.description && (
                            <Paper withBorder radius="md" className={sidebarClasses.card}>
                                <Group gap="xs" className={sidebarClasses.header}>
                                    <IconReaderText height={18} />
                                    <Text fw={700}>{t('bookPage.description')}</Text>
                                </Group>
                                <Text size="sm" p="md" style={{ lineHeight: 1.7 }}>{series.description}</Text>
                            </Paper>
                        )}
                    </Stack>
                </Box>
                <Stack gap="xl" style={{ flex: 1, minWidth: 0 }}>
                    <BooksList
                        libraryId={libraryId}
                        series={series?.id}
                        query={query}
                        sortBy="seriesIndex"
                        sortDirection={sortDirection}
                        pageNumber={pageNumber}
                        pageSize={pageSize}
                        showSearch={false}
                        showTitle={false} />
                </Stack>
            </Flex>
        </PageContent>
    </Container>);
}

export default SeriesPage;
