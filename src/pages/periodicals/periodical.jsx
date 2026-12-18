import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";

// UI Library Imports
import { Box, Container, Divider, Flex, Group, Stack } from "@mantine/core";

// Local Imports
import { useGetPeriodicalByIdQuery } from '@/store/slices/periodicals.api';
import { IconNames, IconIssues } from '@/components/icon'
import PageHeader, { PageHeaderSkeleton } from '@/components/pageHeader';
import PageContent from '@/components/pageContent';
import ShareButton from '@/components/detail/shareButton';
import IssuesList from "@/components/periodicals/issues/issuessList";
import FrequencyIcon from "@/components/periodicals/frequencyIcon";
import PeriodicalSideBar from "@/components/periodicals/periodicalSideBar";
import IconText from "@/components/iconText";
import Error from '@/components/error';
import If from '@/components/if'
//-----------------------------------------
const PeriodicalPage = () => {
    const { t } = useTranslation();
    const { libraryId, periodicalId, volumeNumber } = useParams();
    const {
        data: periodical,
        error: errorLoadingPeriodical,
        isFetching: loadingPeriodical,
        refetch
    } = useGetPeriodicalByIdQuery({
        libraryId,
        periodicalId
    });

    if (loadingPeriodical) {
        return (<Container my="md">
            <PageHeaderSkeleton />
        </Container>);
    }

    if (errorLoadingPeriodical) {
        return (<Container fluid mt="sm">
            <Error title={t('book.error.loading.title')}
                detail={t('book.error.loading.detail')}
                onRetry={refetch} />
        </Container>)
    }

    return (<Container fluid>
        <PageHeader
            title={periodical.title}
            defaultIcon={IconNames.Periodical}
            bgImage={periodical.links?.image}
            inlineSubTitle
            subTitle={
                <Group gap="xs">
                    <FrequencyIcon frequency={periodical.frequency} showLabel c="dimmed" size="sm" height={16} />
                    <If condition={periodical.issueCount > 0}>
                        <>
                            <Divider orientation="vertical" />
                            <IconText icon={<IconIssues height={16} style={{ color: 'var(--mantine-color-dark-2)' }} />} text={t('periodical.issueCount', { count: periodical.issueCount })} />
                        </>
                    </If>
                </Group>
            }
            details={periodical.description}
            breadcrumbs={[
                { title: t('header.home'), href: `/libraries/${libraryId}`, icon: IconNames.Home },
                { title: t('header.periodicals'), href: `/libraries/${libraryId}/explore/periodicals`, icon: IconNames.Periodicals },
            ]}
            cornerAction={<ShareButton title={periodical.title} />} />

        <PageContent>
            <Flex gap="xl" align="flex-start" px="lg" py="md">
                <Box visibleFrom="md" w={260} style={{ flexShrink: 0 }}>
                    <PeriodicalSideBar libraryId={libraryId} periodicalId={periodicalId} />
                </Box>
                <Stack gap="xl" style={{ flex: 1, minWidth: 0 }}>
                    <IssuesList libraryId={libraryId}
                        periodicalId={periodicalId}
                        volumeNumber={volumeNumber}
                        frequency={periodical.frequency}
                        showTitle={false} />
                </Stack>
            </Flex>
        </PageContent>
    </Container>);
};

export default PeriodicalPage;
