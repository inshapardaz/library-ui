import PropTypes from 'prop-types';
import { useTranslation } from "react-i18next";
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

// UI Library Imports
import { Button } from "@mantine/core";

// Local Imports
import { IconReaderText, IconReaderImage } from '@/components/icon';
import SplitButton from '@/components/splitButton';
import BookFormat from '@/models/bookFormat';
import { accountUrl } from '@/utils/returnUrl';
//------------------------------------------------------

// The primary reading action for a whole issue: Read (with a format menu when there are
// several ways to read it) for signed-in readers, "Sign in to read" for everyone else - same
// pattern as BookReadButton.
const IssueReadButton = ({ libraryId, periodicalId, issue }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const user = useSelector((state) => state.auth.user);

    if (!issue) {
        return null;
    }

    if (!user) {
        return (
            <Button component="a" href={accountUrl('/account/login')} leftSection={<IconReaderText />}>
                {t('login.signInToRead')}
            </Button>
        );
    }

    const hasEpub = issue.contents?.some((c) => c.mimeType === BookFormat.Epub);
    const hasPdf = issue.contents?.some((c) => c.mimeType === BookFormat.Pdf);
    const hasArticles = issue.articleCount > 0;
    const hasPages = issue.pageCount > 0;

    const readOptions = [
        hasEpub && { key: 'epub', label: t('book.actions.read.asEpub'), format: BookFormat.Epub, icon: <IconReaderText /> },
        hasPdf && { key: 'pdf', label: t('book.actions.read.asPdf'), format: BookFormat.Pdf, icon: <IconReaderText /> },
        hasArticles && { key: 'articles', label: t('issue.actions.read.articles'), format: 'articles', icon: <IconReaderText /> },
        hasPages && { key: 'pages', label: t('issue.actions.read.pages'), format: 'pages', icon: <IconReaderImage /> },
    ].filter(Boolean);

    if (readOptions.length === 0) {
        return null;
    }

    const base = `/libraries/${libraryId}/periodicals/${periodicalId}/volumes/${issue.volumeNumber}/issues/${issue.issueNumber}/ebook`;
    const goToOption = (option) => {
        navigate(`${base}${option.format ? `?format=${option.format}` : ''}`);
    };

    if (readOptions.length === 1) {
        return (
            <Button leftSection={readOptions[0].icon} onClick={() => goToOption(readOptions[0])}>
                {t('issue.readIssue')}
            </Button>
        );
    }

    return (
        <SplitButton
            button={<Button leftSection={readOptions[0].icon} onClick={() => goToOption(readOptions[0])}>{t('issue.readIssue')}</Button>}
            options={readOptions.map((option) => ({
                key: option.key,
                label: option.label,
                icon: option.icon,
                onClick: () => goToOption(option),
            }))} />
    );
};

IssueReadButton.propTypes = {
    libraryId: PropTypes.string,
    periodicalId: PropTypes.string,
    issue: PropTypes.shape({
        volumeNumber: PropTypes.number,
        issueNumber: PropTypes.number,
        articleCount: PropTypes.number,
        pageCount: PropTypes.number,
        contents: PropTypes.arrayOf(PropTypes.shape({
            mimeType: PropTypes.string,
        })),
    }),
};

export default IssueReadButton;
