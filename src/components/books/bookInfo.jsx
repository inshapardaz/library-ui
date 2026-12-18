import PropTypes from 'prop-types';
import { useTranslation } from "react-i18next";

// UI Library Imports
import { Group, Paper, Stack, Text } from "@mantine/core";

// Local imports
import { IconBook } from '@/components/icon';
import classes from '@/components/explore/exploreSidebar.module.css';
//------------------------------------------------------

// The book's details as "Label: value" lines (publisher, year, language, copyrights, pages), in
// the same bordered "Filters"-card look as the other sidebar cards, with the title in its header.
const BookInfo = ({ book }) => {
    const { t } = useTranslation();

    if (!book) {
        return null;
    }

    const rows = [
        [t('bookPage.publisher'), book.publisher],
        [t('bookPage.year'), book.yearPublished],
        [t('bookPage.language'), book.language ? t(`languages.${book.language}`) : null],
        [t('bookPage.copyrights'), book.copyrights ? t(`copyrights.${book.copyrights}`) : null],
        [t('bookPage.pageCount'), book.pageCount > 0 ? book.pageCount : null],
    ].filter(([, value]) => value != null && value !== '');

    return (
        <Paper withBorder radius="md" className={classes.card}>
            <Group gap="xs" className={classes.header}>
                <IconBook height={18} />
                <Text fw={700}>{t('bookPage.details')}</Text>
            </Group>
            <Stack gap="xs" p="md">
                {rows.map(([label, value]) => (
                    <Text key={label} size="sm"><Text span fw={700}>{label}:</Text> {value}</Text>
                ))}
            </Stack>
        </Paper>
    );
};

BookInfo.propTypes = {
    book: PropTypes.shape({
        publisher: PropTypes.string,
        yearPublished: PropTypes.number,
        language: PropTypes.string,
        copyrights: PropTypes.string,
        pageCount: PropTypes.number
    })
};

export default BookInfo;
