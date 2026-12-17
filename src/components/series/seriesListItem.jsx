import PropTypes from 'prop-types';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { Button, Group, Paper, Stack, Text, rem } from '@mantine/core';

// Local Imports
import { IconSeries, IconBooks, IconReaderText } from '@/components/icon';
import IconText from '@/components/iconText';
import If from '@/components/if';
import shared from '@/components/literatureListItem.module.css';
//-------------------------------------

const ITEM_HEIGHT = rem(120);
const COVER_WIDTH = rem(120);

const SeriesListItem = ({ libraryId, series }) => {
    const { t } = useTranslation();
    const [imgError, setImgError] = useState(false);
    const icon = <IconSeries width={32} />;
    const link = `/libraries/${libraryId}/series/${series.id}`;

    return (
        <Paper withBorder radius="md" className={shared.item} style={{ height: ITEM_HEIGHT }}>
            <Group gap="md" wrap="nowrap" align="stretch" className={shared.row}>
                <div className={shared.cover} style={{ width: COVER_WIDTH }}>
                    <If condition={series.links?.image && !imgError} elseChildren={<div className={shared.coverFallback}>{icon}</div>}>
                        <img src={series?.links?.image} alt="" loading="lazy" onError={() => setImgError(true)} className={shared.coverImage} />
                    </If>
                </div>
                <Stack gap={6} py="md" style={{ flex: 1, minWidth: 0 }}>
                    <Text component={Link} to={link} truncate="end" fw={700} size="lg">{series.name}</Text>
                    <Stack gap={6} mt="auto">
                        <If condition={series.bookCount != null}>
                            <IconText size="sm" icon={<IconBooks height={16} style={{ color: 'var(--mantine-color-dark-2)' }} />}
                                text={t('author.bookCount', { count: series.bookCount })} />
                        </If>
                    </Stack>
                </Stack>
                <Button component={Link} to={link} variant="light" size="compact-md" visibleFrom="xs" ml="md" mr="xl"
                    style={{ alignSelf: 'center' }}
                    leftSection={<IconReaderText height={16} />}>
                    {t('actions.view')}
                </Button>
            </Group>
        </Paper>
    );
};

SeriesListItem.propTypes = {
    libraryId: PropTypes.string,
    series: PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string,
        bookCount: PropTypes.number,
        links: PropTypes.shape({
            image: PropTypes.string
        })
    })
}

export default SeriesListItem;
