import PropTypes from 'prop-types';
import { useTranslation } from "react-i18next";
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

// UI Library Imports
import { Button } from "@mantine/core";

// Local Imports
import { IconReaderText, IconReaderImage } from '@/components/icon';
import If from '@/components/if';
import SplitButton from '@/components/splitButton';
import BookFormat from '@/models/bookFormat';
import { accountUrl } from '@/utils/returnUrl';
//------------------------------------------------------

// The primary action of a book: Read (with a format menu when there are several formats) for
// signed-in readers, "Sign in to read" for everyone else, since reading needs a login.
const BookReadButton = ({ libraryId, book, resume = false, fullWidth = false }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const user = useSelector((state) => state.auth.user);

    if (!book) {
        return null;
    }

    if (!user) {
        return (
            <Button component="a" href={accountUrl('/account/login')} leftSection={<IconReaderText />} fullWidth={fullWidth}>
                {t('login.signInToRead')}
            </Button>
        );
    }

    const hasEpub = book.contents?.some((c) => c.mimeType === BookFormat.Epub) || book.chapterCount > 0;
    const hasPdf = book.contents?.some((c) => c.mimeType === BookFormat.Pdf);
    const hasPages = book.pageCount > 0;
    const hasMarkdown = book.contents?.some((c) => [BookFormat.Markdown, BookFormat.Html].includes(c.mimeType));
    const hasText = book.contents?.some((c) => c.mimeType === BookFormat.Text);

    const readOptions = [
        hasEpub && { key: 'epub', label: t('book.actions.read.asEpub'), format: BookFormat.Epub, icon: <IconReaderText /> },
        hasPdf && { key: 'pdf', label: t('book.actions.read.asPdf'), format: BookFormat.Pdf, icon: <IconReaderText /> },
        hasPages && { key: 'pages', label: t('book.actions.read.asPages'), format: 'pages', icon: <IconReaderImage /> },
        hasMarkdown && { key: 'markdown', label: t('book.actions.read.asMarkdown'), format: BookFormat.Markdown, icon: <IconReaderText /> },
        hasText && { key: 'text', label: t('book.actions.read.asText'), format: BookFormat.Text, icon: <IconReaderText /> },
    ].filter(Boolean);

    const goToOption = (option) => {
        navigate(`/libraries/${libraryId}/books/${book.id}/ebook${option.format ? `?format=${option.format}` : ''}`);
    };

    const readLabel = resume ? t('bookPage.resume') : t('book.actions.read.title');

    return (<>
        <If condition={readOptions.length === 1}>
            <Button leftSection={readOptions[0]?.icon} onClick={() => goToOption(readOptions[0])} fullWidth={fullWidth}>
                {readLabel}
            </Button>
        </If>

        <If condition={readOptions.length > 1}>
            <SplitButton
                fullWidth={fullWidth}
                button={<Button leftSection={readOptions[0]?.icon} onClick={() => goToOption(readOptions[0])}>{readLabel}</Button>}
                options={readOptions.map((option) => ({
                    key: option.key,
                    label: option.label,
                    icon: option.icon,
                    onClick: () => goToOption(option),
                }))} />
        </If>
</>);
};

BookReadButton.propTypes = {
    libraryId: PropTypes.string,
    resume: PropTypes.bool,
    fullWidth: PropTypes.bool,
    book: PropTypes.shape({
        id: PropTypes.number,
        pageCount: PropTypes.number,
        chapterCount: PropTypes.number,
        contents: PropTypes.arrayOf(PropTypes.shape({
            id: PropTypes.number,
            bookId: PropTypes.number,
            fileName: PropTypes.string,
            mimeType: PropTypes.string,
            language: PropTypes.string,
        }))
    })
};

export default BookReadButton;
