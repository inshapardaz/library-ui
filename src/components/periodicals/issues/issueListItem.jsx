import PropTypes from 'prop-types';
import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { Button, Divider, Group, Paper, Stack, Text, rem } from '@mantine/core';
import moment from "moment";

// Local Imports
import { getDateFormatFromFrequency } from '@/utils';
import { IconIssue, IconPages, IconIssueArticle, IconVolumeNumber, IconIssueNumber, IconReaderText } from '@/components/icon';
import IconText from '@/components/iconText';
import If from '@/components/if';
import shared from '@/components/literatureListItem.module.css';
//-------------------------------------
const ITEM_HEIGHT = rem(120);
const COVER_WIDTH = rem(120);

const IssueListItem = ({ libraryId, issue, frequency }) => {
    const { t } = useTranslation();
    const [imgError, setImgError] = useState(false);

    const icon = <IconIssue width={40} />;
    const link = `/libraries/${libraryId}/periodicals/${issue.periodicalId}/volumes/${issue.volumeNumber}/issues/${issue.issueNumber}`;
    const title = moment(issue.issueDate).format(getDateFormatFromFrequency(frequency));
    const iconStyle = { color: 'var(--mantine-color-dark-2)' };

    const metaSegments = [
        <IconText key="volume" size="sm" icon={<IconVolumeNumber height={16} style={iconStyle} />}
            text={t('issue.volumeNumber.title', { volumeNumber: issue.volumeNumber })}
            link={`/libraries/${libraryId}/periodicals/${issue.periodicalId}/volumes/${issue.volumeNumber}`} />,
        <IconText key="issue" size="sm" icon={<IconIssueNumber height={16} style={iconStyle} />}
            text={t('issue.issueNumber.title', { issueNumber: issue.issueNumber })} />,
        issue.pageCount > 0 && (
            <IconText key="pages" size="sm" icon={<IconPages height={16} style={iconStyle} />} text={t('issue.pageCount', { count: issue.pageCount })} />
        ),
        issue.articleCount > 0 && (
            <IconText key="articles" size="sm" icon={<IconIssueArticle height={16} style={iconStyle} />} text={t('issue.articleCount', { count: issue.articleCount })} />
        ),
    ].filter(Boolean);

    return (
        <Paper withBorder radius="md" className={shared.item} style={{ height: ITEM_HEIGHT }}>
            <Group gap="md" wrap="nowrap" align="stretch" className={shared.row}>
                <div className={shared.cover} style={{ width: COVER_WIDTH }}>
                    <If condition={issue.links?.image && !imgError} elseChildren={<div className={shared.coverFallback}>{icon}</div>}>
                        <img src={issue?.links?.image} alt="" loading="lazy" onError={() => setImgError(true)} className={shared.coverImage} />
                    </If>
                </div>
                <Stack gap={6} py="md" style={{ flex: 1, minWidth: 0 }}>
                    <Text component={Link} to={link} truncate="end" fw={700} size="lg">{title}</Text>
                    <Stack gap={6} mt="auto">
                        <Group gap="sm" wrap="wrap">
                            {metaSegments.map((segment, index) => (
                                <Fragment key={index}>
                                    {index > 0 && <Divider orientation="vertical" />}
                                    {segment}
                                </Fragment>
                            ))}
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
    )
}

IssueListItem.propTypes = {
    libraryId: PropTypes.string,
    frequency: PropTypes.string,
    issue: PropTypes.shape({
        id: PropTypes.number,
        issueNumber: PropTypes.number,
        volumeNumber: PropTypes.number,
        issueDate: PropTypes.string,
        periodicalId: PropTypes.number,
        periodicalName: PropTypes.string,
        pageCount: PropTypes.number,
        articleCount: PropTypes.number,
        links: PropTypes.shape({
            image: PropTypes.string
        })
    })
}

export default IssueListItem;
