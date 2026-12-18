import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

// Ui Library imports
import { Anchor, Box, Button, Center, Divider, Group, Loader, Stack, Title } from '@mantine/core';
import { Carousel } from '@mantine/carousel';

// Local imports
import { IconRefreshAlert } from '@/components/icon';
import classes from './shelfSection.module.css';

//------------------------------

// A titled carousel for the Home page. Renders nothing when there is nothing to show, so empty
// sections (a library without poetry, say) do not leave gaps.
const CarouselSection = ({ title, viewAllTo, result, render, slideSize, divider = true }) => {
    const { t } = useTranslation();
    const items = result.data?.data ?? [];

    if (!result.isFetching && !result.error && items.length === 0) {
        return null;
    }

    let content;
    if (result.isFetching) {
        content = <Center h={100}><Loader size={30} /></Center>;
    } else if (result.error) {
        content = (
            <Center h={100}>
                <Button rightSection={<IconRefreshAlert />} onClick={result.refetch}>{t('actions.retry')}</Button>
            </Center>);
    } else {
        content = (
            <Carousel
                slideSize={slideSize ?? { base: '46%', sm: '50%', md: '33.333333%', lg: '20%' }}
                slideGap="md"
                loop
                align="start">
                {items.map((item) => (
                    <Carousel.Slide key={item.id}>{render(item)}</Carousel.Slide>
                ))}
            </Carousel>);
    }

    return (
        <Box>
            <Stack>
                {(title || viewAllTo) && (
                    <Group justify="space-between">
                        {title && <Title order={3}>{title}</Title>}
                        {viewAllTo && <Anchor className={classes.viewAll} component={Link} underline="hover" to={viewAllTo}>{t('actions.viewAll')}</Anchor>}
                    </Group>
                )}
                {content}
                {divider && <Divider my="md" />}
            </Stack>
        </Box>
    );
};

CarouselSection.propTypes = {
    title: PropTypes.string,
    viewAllTo: PropTypes.string,
    result: PropTypes.object.isRequired,
    render: PropTypes.func.isRequired,
    slideSize: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
    divider: PropTypes.bool,
};

export default CarouselSection;
