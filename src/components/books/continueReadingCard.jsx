import PropTypes from 'prop-types';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library import
import { Box, Group, Paper, Progress, Stack, Text } from '@mantine/core';

// Local imports
import { IconBook } from '@/components/icon';
import BookReadButton from './bookReadButton';
import classes from './continueReadingCard.module.css';
//---------------------------------------

// The single most recently read book, surfaced above the rest so a signed-in reader can pick
// up where they left off without hunting through their shelf.
const ContinueReadingCard = ({ libraryId, book }) => {
    const { t } = useTranslation();
    const [imgError, setImgError] = useState(false);
    const href = `/libraries/${libraryId}/books/${book.id}`;
    const authors = (book.authors ?? []).map((author) => author.name).join(', ');
    const value = book?.readProgress?.progressValue;
    const progress = typeof value === 'number' ? Math.max(0, Math.min(100, value)) : null;

    return (
        <Paper radius="md" p="md" className={classes.card}>
            <Group wrap="nowrap" align="center">
                <Link to={href} className={classes.cover} aria-label={book.title}>
                    {book.links?.image && !imgError
                        ? <img src={book.links.image} alt="" loading="lazy" onError={() => setImgError(true)} />
                        : <IconBook width={28} style={{ color: 'var(--mantine-color-accent-4)' }} />}
                </Link>
                <Stack gap={4} style={{ flex: 1, minWidth: 0 }}>
                    <Text fz="xs" className={classes.label}>{t('book.continueReading')}</Text>
                    <Text component={Link} to={href} fw={600} fz="md" lineClamp={1} c="inherit" td="none">
                        {book.title}
                    </Text>
                    {authors && <Text fz="xs" c="dimmed" lineClamp={1}>{authors}</Text>}
                    {progress !== null && (
                        <Progress value={progress} size={4} mt={2} aria-label={t('book.progress', { value: Math.round(progress) })} />
                    )}
                </Stack>
                <Box visibleFrom="xs">
                    <BookReadButton libraryId={libraryId} book={book} resume />
                </Box>
            </Group>
        </Paper>
    );
};

ContinueReadingCard.propTypes = {
    libraryId: PropTypes.string,
    book: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        authors: PropTypes.array,
        readProgress: PropTypes.shape({
            progressValue: PropTypes.number,
        }),
        links: PropTypes.shape({
            image: PropTypes.string,
        })
    })
};

export default ContinueReadingCard;
