
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

// Ui Library imports
import { Anchor, Box, Button, Center, Divider, Group, Loader, LoadingOverlay, Stack, Text, Title } from "@mantine/core";
import { Carousel } from '@mantine/carousel';

// Local imports
import { useGetBooksQuery } from '@/store/slices/books.api';
import { SortDirection } from "@/models";
import { IconRefreshAlert } from '@/components/icon';
import BookCard from './bookCard';
import ContinueReadingCard from './continueReadingCard';
import classes from '@/components/home/shelfSection.module.css';
//------------------------------
const LastReadBooks = ({ libraryId }) => {
    const { t } = useTranslation();
    const {
        refetch,
        data: books,
        error,
        isFetching,
    } = useGetBooksQuery({
        libraryId,
        read: true,
        sortDirection: SortDirection.Descending
    });

    if (isFetching) {
        return (
            <Center h={100}>
                <LoadingOverlay visible={true} loaderProps={{ children: <Loader size={30} /> }} />
            </Center>);
    }

    if (error) {
        return (
            <Center h={100}>
                <Button rightSection={<IconRefreshAlert />} onClick={refetch}>{t('actions.retry')}</Button>
            </Center>);
    }

    if (!books?.data || books.data.length === 0) {
        return (<Center h={100}><Text>{t('books.empty')}</Text></Center>);
    }

    const [current, ...rest] = books.data;

    return (<Box>
        <Stack>
            <ContinueReadingCard libraryId={libraryId} book={current} />
            {rest.length > 0 && (<>
                <Group justify="space-between">
                    <Title order={4}>{t('book.lastRead')}</Title>
                    <Anchor className={classes.viewAll} component={Link} underline="hover" to={`/libraries/${libraryId}/my/history`}>{t('actions.viewAll')}</Anchor>
                </Group>
                <Carousel
                    slideSize="auto"
                    slideGap="sm"
                    loop
                    align="start"
                >
                    {rest.map((book) => (
                        <Carousel.Slide key={book.id}><BookCard libraryId={libraryId} book={book} width={200} /></Carousel.Slide>
                    ))}
                </Carousel>
            </>)}
            <Divider my="md" />
        </Stack>
    </Box>)
}

LastReadBooks.propTypes = {
    libraryId: PropTypes.string
};

export default LastReadBooks;