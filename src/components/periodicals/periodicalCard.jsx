import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

// Ui Library import
import { Divider, Group } from '@mantine/core';

// Local imports
import EntityCard from '@/components/entityCard';
import { IconPeriodical, IconPages } from '@/components/icon';
import IconText from '@/components/iconText';
import FrequencyIcon from './frequencyIcon';
import If from '@/components/if';
//---------------------------------------

const PeriodicalCard = ({ libraryId, periodical }) => {
    const { t } = useTranslation();
    const iconStyle = { color: 'var(--mantine-color-dark-2)' };

    return (
        <EntityCard
            to={`/libraries/${libraryId}/periodicals/${periodical.id}`}
            name={periodical.title}
            image={periodical.links?.image}
            icon={<IconPeriodical width={36} />}
            aspect="1"
            meta={
                <Group gap="sm" wrap="wrap" mt="xs">
                    <FrequencyIcon frequency={periodical.frequency} showLabel c="dimmed" size="sm" height={16} style={iconStyle} />
                    <If condition={periodical.issueCount != null}>
                        <>
                            <Divider orientation="vertical" />
                            <IconText size="sm" icon={<IconPages height={16} style={iconStyle} />}
                                text={t('periodical.issueCount', { count: periodical.issueCount })} />
                        </>
                    </If>
                </Group>
            } />
    );
};

PeriodicalCard.propTypes = {
    libraryId: PropTypes.string,
    periodical: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        frequency: PropTypes.string,
        issueCount: PropTypes.number,
        links: PropTypes.shape({
            image: PropTypes.string
        })
    })
};

export default PeriodicalCard;
