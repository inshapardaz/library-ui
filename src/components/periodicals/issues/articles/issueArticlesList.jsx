import PropTypes from 'prop-types';
import { useTranslation } from "react-i18next";

// Ui Library Imports
import { Center, Skeleton, Stack, Text } from '@mantine/core';

// Local imports
import { useGetIssueArticlesQuery } from '@/store/slices/issues.api';
import Error from '@/components/error';
import IssueArticleListItem from './issueArticleListItem';
import ListTitle from '@/components/listTitle';
//------------------------------

const IssueArticlesList = ({
    libraryId,
    periodicalId = null,
    volumeNumber = null,
    issueNumber = null,
    issue = null
}) => {
    const { t } = useTranslation();

    const {
        refetch,
        data: articles,
        isError,
        isFetching,
    } = useGetIssueArticlesQuery({
        libraryId,
        periodicalId,
        volumeNumber,
        issueNumber,
    });

    const title = <ListTitle title={t('issue.articles.title')} />;

    if (isFetching) {
        return (<Stack gap="sm">
            {title}
            {Array(6).fill(1).map((_, index) => <Skeleton key={index} height={64} radius="md" />)}
        </Stack>);
    }
    if (isError) {
        return (<Stack gap="sm">
            {title}
            <Error title={t('issue.articles.errors.loading.title')}
                detail={t('issue.articles.errors.loading.subTitle')}
                onRetry={refetch} />
        </Stack>);
    }
    if (!articles || !articles.data || articles.data.length < 1) {
        return (<Stack gap="sm">
            {title}
            <Center h={100}><Text c="dimmed">{t('issue.articles.empty.title')}</Text></Center>
        </Stack>);
    }

    return (
        <Stack gap="sm">
            {title}
            {articles.data.map((article) => (
                <IssueArticleListItem key={article.id}
                    libraryId={libraryId}
                    periodicalId={periodicalId}
                    volumeNumber={volumeNumber}
                    issueNumber={issueNumber}
                    issue={issue}
                    article={article} />
            ))}
        </Stack>
    );
}

IssueArticlesList.propTypes = {
    libraryId: PropTypes.string,
    periodicalId: PropTypes.string,
    volumeNumber: PropTypes.string,
    issueNumber: PropTypes.string,
    issue: PropTypes.object,
}

export default IssueArticlesList;
