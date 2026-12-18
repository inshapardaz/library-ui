import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

// UI library imports
import { Box, Button, Card, Group, Stack, Text } from '@mantine/core';

// Local imports
import BookFormat from '@/models/bookFormat';
import { IconFile, IconFileEpub, IconFilePdf, IconFileMarkdown, IconReaderText } from '@/components/icon';
import ListTitle from '@/components/listTitle';
//------------------------------------------------------

const FORMAT_ICONS = {
    [BookFormat.Epub]: IconFileEpub,
    [BookFormat.Pdf]: IconFilePdf,
    [BookFormat.Markdown]: IconFileMarkdown,
};

// The files a book is available as, each with its format (as an icon) and a Read button.
const BookFiles = ({ libraryId, book }) => {
    const { t } = useTranslation();
    const files = book?.contents ?? [];

    if (files.length === 0) {
        return null;
    }

    return (
        <Stack gap="sm">
            <ListTitle title={t('bookPage.files')} />
            {files.map((file) => {
                const FormatIcon = FORMAT_ICONS[file.mimeType] ?? IconFile;
                return (
                    <Card key={file.id ?? file.fileName} padding="sm" shadow="xs">
                        <Group wrap="nowrap" gap="md">
                            <Box w={40} h={40} style={{ display: 'grid', placeItems: 'center', borderRadius: 'var(--mantine-radius-md)', background: 'light-dark(var(--mantine-color-accent-0), var(--mantine-color-dark-6))', color: 'var(--mantine-primary-color-filled)' }}>
                                <FormatIcon height={20} />
                            </Box>
                            <Box style={{ flex: 1, minWidth: 0 }}>
                                <Text fw={600} truncate="end">{file.fileName}</Text>
                            </Box>
                            <Button component={Link}
                                to={`/libraries/${libraryId}/books/${book.id}/ebook?format=${encodeURIComponent(file.mimeType)}`}
                                variant="light" size="compact-md" leftSection={<IconReaderText height={16} />}>
                                {t('bookPage.read')}
                            </Button>
                        </Group>
                    </Card>
                );
            })}
        </Stack>
    );
};

BookFiles.propTypes = {
    libraryId: PropTypes.string,
    book: PropTypes.shape({
        id: PropTypes.number,
        contents: PropTypes.arrayOf(PropTypes.shape({
            id: PropTypes.number,
            fileName: PropTypes.string,
            mimeType: PropTypes.string,
        })),
    }),
};

export default BookFiles;
