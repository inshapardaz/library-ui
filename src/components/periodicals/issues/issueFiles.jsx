import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

// Ui Library imports
import { Badge, Box, Group, Paper, Stack, Text, ActionIcon, Tooltip } from '@mantine/core';

// Local imports
import { IconFile, IconReaderText, IconDownload } from '@/components/icon';
import If from '@/components/if';
import classes from '@/components/explore/exploreSidebar.module.css';
//------------------------------------------------------

const FORMAT_LABELS = {
    'application/epub+zip': 'EPUB',
    'application/pdf': 'PDF',
    'text/markdown': 'MD',
    'text/plain': 'TXT',
    'text/html': 'HTML',
};

// The whole-issue files (as opposed to per-article content) this issue is available as, each
// with a Read (opens the unified qari reader on this file's format) and Download action - same
// bordered "Filters"-card look as the other issue-page sidebar, for a consistent sidebar family.
const IssueFiles = ({ libraryId, periodicalId, issue }) => {
    const { t } = useTranslation();
    const files = issue?.contents ?? [];
    const base = `/libraries/${libraryId}/periodicals/${periodicalId}/volumes/${issue?.volumeNumber}/issues/${issue?.issueNumber}/ebook`;

    return (
        <Paper withBorder radius="md" className={classes.card}>
            <Stack gap="sm" className={classes.header}>
                <Group gap="xs">
                    <IconFile height={18} />
                    <Text fw={700}>{t('issue.files.title')}</Text>
                </Group>
            </Stack>
            <Stack p="md" gap="sm">
                {files.length === 0 && <Text size="sm" c="dimmed">{t('issue.files.empty.title')}</Text>}
                {files.map((file) => (
                    <Group key={file.id ?? file.fileName} wrap="nowrap" gap="sm">
                        <Box w={32} h={32} style={{ display: 'grid', placeItems: 'center', flexShrink: 0, borderRadius: 'var(--mantine-radius-md)', background: 'light-dark(var(--mantine-color-accent-0), var(--mantine-color-dark-6))', color: 'var(--mantine-primary-color-filled)' }}>
                            <IconFile height={16} />
                        </Box>
                        <Box style={{ flex: 1, minWidth: 0 }}>
                            <Text size="sm" fw={600} truncate="end">{file.fileName}</Text>
                            <Badge variant="light" size="xs">{FORMAT_LABELS[file.mimeType] ?? file.mimeType}</Badge>
                        </Box>
                        <If condition={file.links?.self}>
                            <Tooltip label={t('issue.files.read')}>
                                <ActionIcon component={Link} to={`${base}?format=${encodeURIComponent(file.mimeType)}`} variant="light" size="lg">
                                    <IconReaderText height={16} />
                                </ActionIcon>
                            </Tooltip>
                        </If>
                        <If condition={file.links?.download}>
                            <Tooltip label={t('issue.files.download')}>
                                <ActionIcon component="a" href={file.links?.download} download variant="light" size="lg">
                                    <IconDownload height={16} />
                                </ActionIcon>
                            </Tooltip>
                        </If>
                    </Group>
                ))}
            </Stack>
        </Paper>
    );
};

IssueFiles.propTypes = {
    libraryId: PropTypes.string,
    periodicalId: PropTypes.string,
    issue: PropTypes.shape({
        volumeNumber: PropTypes.number,
        issueNumber: PropTypes.number,
        contents: PropTypes.arrayOf(PropTypes.shape({
            id: PropTypes.number,
            fileName: PropTypes.string,
            mimeType: PropTypes.string,
            links: PropTypes.shape({
                self: PropTypes.string,
                download: PropTypes.string,
            }),
        })),
    }),
};

export default IssueFiles;
