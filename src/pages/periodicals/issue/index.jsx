import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";

// UI Library Import
import { Box, Container, Divider, Flex, Group, Stack, Text } from "@mantine/core";
import moment from "moment";

// Local Import
import { useGetPeriodicalByIdQuery } from '@/store/slices/periodicals.api';
import { useGetIssueQuery } from "@/store/slices/issues.api";
import { IconNames, IconPages, IconIssueArticle, IconVolumeNumber, IconIssueNumber } from '@/components/icon';
import IconText from '@/components/iconText';
import PageHeader, { PageHeaderSkeleton } from '@/components/pageHeader';
import PageContent from '@/components/pageContent';
import ShareButton from "@/components/detail/shareButton";
import IssueReadButton from "@/components/periodicals/issues/issueReadButton";
import IssueArticlesList from "@/components/periodicals/issues/articles/issueArticlesList";
import IssueFiles from "@/components/periodicals/issues/issueFiles";
import Error from '@/components/error';
import If from '@/components/if';
import Img from '@/components/img';
import { getDateFormatFromFrequency } from '@/utils';

// -----------------------------------------
const IssuePage = () => {
    const { t } = useTranslation();
    const { libraryId, periodicalId, volumeNumber, issueNumber } = useParams();

    const {
        data: periodical
    } = useGetPeriodicalByIdQuery({
        libraryId,
        periodicalId
    });

    const {
        refetch,
        data: issue,
        error: errorLoadingIssue,
        isFetching: loadingIssue,
    } = useGetIssueQuery({
        libraryId,
        periodicalId,
        volumeNumber,
        issueNumber,
    });

    if (loadingIssue) {
        return (<Container my="md"><PageHeaderSkeleton /></Container>);
    }
    if (errorLoadingIssue) {
        return (<Container fluid mt="sm">
            <Error title={t('book.error.loading.title')}
                detail={t('book.error.loading.detail')}
                onRetry={refetch} />
        </Container>)
    }
    if (!issue) {
        return (<Container fluid mt="sm"><Text>{t('issue.empty.title')}</Text></Container>);
    }

    const title = moment(issue.issueDate).format(getDateFormatFromFrequency(periodical?.frequency));
    const iconStyle = { color: 'var(--mantine-color-dark-2)' };

    return (<Container fluid>
        <PageHeader
            title={title}
            defaultIcon={IconNames.Issue}
            inlineSubTitle
            subTitle={
                <Group gap="sm" wrap="wrap">
                    <IconText icon={<IconVolumeNumber height={16} style={iconStyle} />}
                        text={t('issue.volumeNumber.title', { volumeNumber: issue.volumeNumber })}
                        link={`/libraries/${libraryId}/periodicals/${periodicalId}/volumes/${issue.volumeNumber}`} />
                    <Divider orientation="vertical" />
                    <IconText icon={<IconIssueNumber height={16} style={iconStyle} />}
                        text={t('issue.issueNumber.title', { issueNumber: issue.issueNumber })} />
                    <If condition={issue.pageCount > 0}>
                        <><Divider orientation="vertical" /><IconText icon={<IconPages height={16} style={iconStyle} />} text={t('issue.pageCount', { count: issue.pageCount })} /></>
                    </If>
                    <If condition={issue.articleCount > 0}>
                        <><Divider orientation="vertical" /><IconText icon={<IconIssueArticle height={16} style={iconStyle} />} text={t('issue.articleCount', { count: issue.articleCount })} /></>
                    </If>
                </Group>
            }
            breadcrumbs={[
                { title: t('header.home'), href: `/libraries/${libraryId}`, icon: IconNames.Home },
                { title: t('header.periodicals'), href: `/libraries/${libraryId}/explore/periodicals`, icon: IconNames.Periodicals },
                { title: periodical?.title, href: `/libraries/${libraryId}/periodicals/${periodicalId}`, icon: IconNames.Periodical },
            ]}
            cornerAction={
                <Group gap="xs" wrap="nowrap">
                    <IssueReadButton libraryId={libraryId} periodicalId={periodicalId} issue={issue} />
                    <ShareButton title={`${periodical?.title ?? ''} - ${title}`} />
                </Group>
            } />

        <PageContent>
            <Flex gap="xl" align="flex-start" px="lg" py="md">
                <Box visibleFrom="md" w={280} style={{ flexShrink: 0 }}>
                    <Stack gap="xl">
                        <Img src={issue.links?.image} radius="md" alt={title} />
                        <IssueFiles libraryId={libraryId} periodicalId={periodicalId} issue={issue} />
                    </Stack>
                </Box>
                <Stack gap="xl" style={{ flex: 1, minWidth: 0 }}>
                    <IssueArticlesList
                        libraryId={libraryId}
                        periodicalId={periodicalId}
                        volumeNumber={volumeNumber}
                        issueNumber={issueNumber}
                        issue={issue} />
                </Stack>
            </Flex>
        </PageContent>
    </Container>);
}

export default IssuePage;
