import PropTypes from 'prop-types';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// UI library imports
import { ActionIcon, Center, Group, NumberInput, Paper, SimpleGrid, Skeleton, Stack, Text } from '@mantine/core';

// Local imports
import { useGetIssuesYearsQuery } from '@/store/slices/issues.api';
import { IconAnnually, IconSearch, IconSliders } from '@/components/icon';
import PeriodicalFrequency from '@/models/periodicalFrequency'
import SidebarLink from '@/components/sidebarLink';
import If from '@/components/if';
import classes from '@/components/explore/exploreSidebar.module.css';
//----------------------------------------------

// The filters beside a periodical's issue listing - same bordered "Filters" card look as
// ExploreSidebar. Issues can't be searched by text, so instead of a search box this offers a
// direct volume/issue number lookup, plus the issue years to jump straight to.
const PeriodicalSideBar = ({ libraryId, periodicalId }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const year = searchParams.get("year");
    const [volumeNumber, setVolumeNumber] = useState('');
    const [issueNumber, setIssueNumber] = useState('');

    const { data: issueYears, isFetching, error }
        = useGetIssuesYearsQuery({ libraryId, periodicalId },
            { skip: libraryId == null || periodicalId == null });

    // A volume number alone jumps to that volume's issues; adding the issue number narrows it
    // down to that exact issue.
    const canFindIssue = volumeNumber !== '';
    const goToIssue = () => {
        if (!canFindIssue) return;
        const base = `/libraries/${libraryId}/periodicals/${periodicalId}/volumes/${volumeNumber}`;
        navigate(issueNumber !== '' ? `${base}/issues/${issueNumber}` : base);
    };

    const header = (
        <Stack gap="sm" className={classes.header}>
            <Group gap="xs">
                <IconSliders height={18} />
                <Text fw={700}>{t('exploreSidebar.filters')}</Text>
            </Group>
            <Group gap="xs" wrap="nowrap" align="flex-end">
                <NumberInput
                    placeholder={t('issue.volumeNumber.label')}
                    aria-label={t('issue.volumeNumber.label')}
                    value={volumeNumber}
                    onChange={setVolumeNumber}
                    min={0}
                    hideControls
                    size="sm"
                    style={{ flex: 1 }}
                    onKeyDown={(event) => { if (event.key === 'Enter') goToIssue(); }} />
                <NumberInput
                    placeholder={t('issue.issueNumber.label')}
                    aria-label={t('issue.issueNumber.label')}
                    value={issueNumber}
                    onChange={setIssueNumber}
                    min={0}
                    hideControls
                    size="sm"
                    style={{ flex: 1 }}
                    onKeyDown={(event) => { if (event.key === 'Enter') goToIssue(); }} />
                <ActionIcon variant="light" size="lg" disabled={!canFindIssue} onClick={goToIssue} aria-label={t('issues.findIssue.action')}>
                    <IconSearch height={16} />
                </ActionIcon>
            </Group>
        </Stack>
    );

    if (isFetching) {
        return (<Paper withBorder radius="md" className={classes.card}>
            {header}
            <Stack p="md" gap="md">
                <SimpleGrid cols={1} spacing={{ base: 10, sm: 'xl' }} verticalSpacing={{ base: 'md', sm: 'xl' }}>
                    {Array(6).fill(1).map((_, index) => <Skeleton key={index} height={32} />)}
                </SimpleGrid>
            </Stack>
        </Paper>);
    }

    if (error) {
        return (<Paper withBorder radius="md" className={classes.card}>
            {header}
            <Stack p="md" gap="md">
                <Center h={100} bg="var(--mantine-color-gray-light)" />
            </Stack>
        </Paper>);
    }

    const hasYears = issueYears?.data?.length > 0;

    return (<Paper withBorder radius="md" className={classes.card}>
        {header}
        <Stack p="md" gap="md">
            <If condition={hasYears} elseChildren={<Center h={100} bg="var(--mantine-color-gray-light)">{t('issues.empty.title')}</Center>}>
                <Stack gap={2}>
                    <SidebarLink
                        to={`/libraries/${libraryId}/periodicals/${periodicalId}`}
                        active={!year}
                        label={t('actions.viewAll')}
                        icon={<IconAnnually height={18} frequency={PeriodicalFrequency.Daily} />}
                    />
                    {
                        issueYears?.data.filter(c => c.count > 0)
                            .map(issueYear => (<SidebarLink
                                key={issueYear.year}
                                active={year == issueYear.year}
                                to={`/libraries/${libraryId}/periodicals/${periodicalId}?year=${issueYear.year}`}
                                label={issueYear.year}
                                count={issueYear.count}
                                icon={<IconAnnually height={18} />}
                            />))
                    }
                </Stack>
            </If>
        </Stack>
    </Paper>);
}

PeriodicalSideBar.propTypes = {
    libraryId: PropTypes.string,
    periodicalId: PropTypes.string,
};

export default PeriodicalSideBar;
