import { useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// UI library imports
import {
    Badge,
    Box,
    Button,
    Card,
    Container,
    Divider,
    Flex,
    Group,
    Paper,
    Progress,
    Stack,
    Text,
    rem,
} from '@mantine/core';

// Local imports
import { useGetBookQuery } from '@/store/slices/books.api';
import BookChaptersList from '@/components/books/bookChaptersList';
import BookFiles from '@/components/books/bookFiles';
import BookBookmarks from '@/components/books/bookBookmarks';
import { useGetBookChaptersQuery } from '@/store/slices/books.api';
import { IconNames, IconBook, IconSeries, IconReaderText } from '@/components/icon';
import IconText from '@/components/iconText';
import AuthorsAvatar from '@/components/authors/authorsAvatar';
import PageHeader, { PageHeaderSkeleton } from '@/components/pageHeader';
import PageContent from '@/components/pageContent';
import Img from '@/components/img';
import classes from './bookPage.module.css';
import sidebarClasses from '@/components/explore/exploreSidebar.module.css';
import FavoriteButton from '@/components/books/favoriteButton';
import BookInfo from '@/components/books/bookInfo';
import BookReadButton from '@/components/books/bookReadButton';
import ShareButton from '@/components/detail/shareButton';
import AddToShelfButton from '@/components/bookShelves/addToShelfButton';
import Error from '@/components/error';
import If from '@/components/if';
//------------------------------------------------------

const BookPage = () => {
    const { t } = useTranslation();
    const { libraryId, bookId } = useParams();
    const user = useSelector((state) => state.auth.user);

    const {
        data: book,
        error: errorLoadingBook,
        isFetching: loadingBook,
        refetch
    } = useGetBookQuery({
        libraryId,
        bookId
    });

    // Shared with the chapter list below (same query, one request); needed for "Chapter 7 of 22"
    const { data: chaptersData } = useGetBookChaptersQuery({ libraryId, bookId }, { skip: !book });
    const chapters = chaptersData?.data ?? [];

    if (loadingBook) {
        return (<Container my="md"><PageHeaderSkeleton /></Container>);
    }

    if (errorLoadingBook) {
        return (<Container fluid mt="sm">
            <Error title={t('book.error.loading.title')}
                detail={t('book.error.loading.detail')}
                onRetry={refetch} />
        </Container>)
    }

    const progress = typeof book.readProgress?.progressValue === 'number' ? book.readProgress.progressValue : null;
    const chapterPosition = chapters.findIndex((chapter) => chapter.id === book.readProgress?.progressId);
    const chapterNumber = book.readProgress?.progressType === 'Chapter' && chapterPosition >= 0 ? chapterPosition + 1 : null;
    const iconStyle = { color: 'var(--mantine-color-dark-2)' };

    return (
        <Container fluid>
            <PageHeader
                title={book.title}
                defaultIcon={IconNames.Book}
                inlineSubTitle
                subTitle={
                    <Group gap="sm" wrap="wrap">
                        <If condition={book.authors?.length > 0}>
                            <AuthorsAvatar libraryId={libraryId} authors={book.authors} size="sm" showNames />
                        </If>
                        <If condition={book.seriesName}>
                            <><Divider orientation="vertical" /><IconText icon={<IconSeries height={16} style={iconStyle} />}
                                text={t('bookPage.series', { index: book.seriesIndex ?? '', series: book.seriesName })} /></>
                        </If>
                        <If condition={(book.categories ?? []).length > 0 || book.isPublic}>
                            <><Divider orientation="vertical" />
                                <Group gap="xs">
                                    {(book.categories ?? []).map((category) => (
                                        <Badge key={category.id} component={Link}
                                            to={`/libraries/${libraryId}/explore/books?category=${category.id}`}
                                            variant="light" style={{ cursor: 'pointer' }}>{category.name}</Badge>
                                    ))}
                                    {book.isPublic && <Badge variant="outline" color="gray">{t('bookPage.publicDomain')}</Badge>}
                                </Group></>
                        </If>
                    </Group>
                }
                breadcrumbs={[
                    { title: t('header.home'), href: `/libraries/${libraryId}`, icon: IconNames.Home },
                    { title: t('header.books'), href: `/libraries/${libraryId}/explore/books`, icon: IconNames.Books },
                ]}
                cornerAction={
                    <Group gap="xs">
                        <FavoriteButton book={book} size={24} />
                        <AddToShelfButton libraryId={libraryId} bookId={book.id} />
                        <ShareButton title={book.title} />
                    </Group>
                } />

            <PageContent>
                <Flex gap="xl" align="flex-start" px="lg" py="md">
                    <Box visibleFrom="md" w={280} style={{ flexShrink: 0 }}>
                        <Stack gap="xl">
                            <Box className={classes.cover}>
                                <Img src={book.links?.image} alt={book.title}
                                    fallback={<IconBook width={56} style={{ color: 'var(--mantine-color-accent-4)' }} />}
                                    w="100%" h="100%" fit="cover" />
                            </Box>
                            {book.description && (
                                <Paper withBorder radius="md" className={sidebarClasses.card}>
                                    <Group gap="xs" className={sidebarClasses.header}>
                                        <IconReaderText height={18} />
                                        <Text fw={700}>{t('bookPage.description')}</Text>
                                    </Group>
                                    <Text size="sm" p="md" style={{ lineHeight: 1.7 }}>{book.description}</Text>
                                </Paper>
                            )}
                            <BookReadButton libraryId={libraryId} book={book} resume={Boolean(user && progress)} fullWidth />
                            <BookInfo book={book} />
                        </Stack>
                    </Box>
                    <Stack gap={rem(40)} style={{ flex: 1, minWidth: 0 }}>
                        {user && progress !== null && (
                            <Card padding="md" my="xs">
                                <Group justify="space-between" mb="xs" wrap="wrap">
                                    <Text size="sm">
                                        {chapterNumber != null ? t('bookPage.chapterOf', { current: chapterNumber, total: chapters.length }) : ''}
                                    </Text>
                                    <Text size="sm">{t('bookPage.complete', { value: Math.round(progress) })}</Text>
                                </Group>
                                <Group gap="md" wrap="nowrap" align="center">
                                    <Progress value={progress} size="sm" style={{ flex: 1 }} />
                                    <Button component={Link} to={`/libraries/${libraryId}/books/${book.id}/ebook`}
                                        size="compact-sm" leftSection={<IconReaderText height={16} />}>
                                        {t('bookPage.resume')}
                                    </Button>
                                </Group>
                            </Card>
                        )}

                        <BookChaptersList libraryId={libraryId} book={book} isLoading={{ loadingBook }} />
                        {user && <BookFiles libraryId={libraryId} book={book} />}
                        {user && <BookBookmarks libraryId={libraryId} bookId={book.id} />}
                    </Stack>
                </Flex>
            </PageContent>
        </Container>
    );
}

export default BookPage;
