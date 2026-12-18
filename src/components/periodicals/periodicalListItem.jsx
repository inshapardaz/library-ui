import PropTypes from 'prop-types';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { Box, Button, Divider, Group, Paper, Stack, Text, Tooltip, rem } from '@mantine/core';

// Local Imports
import { IconPeriodical, IconReaderText, IconPages } from '@/components/icon';
import IconText from '@/components/iconText';
import FrequencyIcon from './frequencyIcon';
import If from '@/components/if';
import shared from '@/components/literatureListItem.module.css';
//-------------------------------------
// Periodical logos are generally square, unlike the portrait book covers this row style was
// designed for - widen the cover to match the row's own height instead of the shared narrow
// default.
const COVER_WIDTH = rem(220);

const PeriodicalListItem = ({ libraryId, periodical }) => {
    const { t } = useTranslation();
    const [imgError, setImgError] = useState(false);
    const icon = <IconPeriodical width={40} />;
    const link = `/libraries/${libraryId}/periodicals/${periodical.id}`;
    const iconStyle = { color: 'var(--mantine-color-dark-2)' };

    return (
        <Paper withBorder radius="md" className={shared.item}>
            <Group gap="md" wrap="nowrap" align="stretch" className={shared.row}>
                <div className={shared.cover} style={{ width: COVER_WIDTH }}>
                    <If condition={periodical.links?.image && !imgError} elseChildren={<div className={shared.coverFallback}>{icon}</div>}>
                        <img src={periodical?.links?.image} alt="" loading="lazy" onError={() => setImgError(true)} className={shared.coverImage} />
                    </If>
                </div>
                <Stack gap={6} py="md" style={{ flex: 1, minWidth: 0 }}>
                    <Text component={Link} to={link} truncate="end" fw={700} size="lg" maw="85%">{periodical.title}</Text>
                    <Box visibleFrom="sm" className={shared.description}>
                        {periodical?.description && (
                            <Tooltip label={periodical.description} withArrow>
                                <Text size="sm" c="dimmed" lineClamp={2}>
                                    {periodical.description}
                                </Text>
                            </Tooltip>
                        )}
                    </Box>
                    <Stack gap={6} mt="auto">
                        <Group gap="sm" wrap="wrap">
                            <FrequencyIcon frequency={periodical.frequency} showLabel c="dimmed" size="sm" height={16} style={iconStyle} />
                            <If condition={periodical.issueCount != null}>
                                <>
                                    <Divider orientation="vertical" />
                                    <IconText size="sm" icon={<IconPages height={16} style={iconStyle} />}
                                        text={t('periodical.issueCount', { count: periodical.issueCount })} />
                                </>
                            </If>
                        </Group>
                    </Stack>
                </Stack>
                <Button component={Link} to={link} variant="light" size="compact-md" visibleFrom="xs" ms="md" me="xl"
                    style={{ alignSelf: 'center' }}
                    leftSection={<IconReaderText height={16} />}>
                    {t('actions.view')}
                </Button>
            </Group>
        </Paper>
    );
};

PeriodicalListItem.propTypes = {
    libraryId: PropTypes.string,
    periodical: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        description: PropTypes.string,
        language: PropTypes.string,
        issueCount: PropTypes.number,
        frequency: PropTypes.number,
        links: PropTypes.shape({
            image: PropTypes.string
        })
    })
}

export default PeriodicalListItem;
