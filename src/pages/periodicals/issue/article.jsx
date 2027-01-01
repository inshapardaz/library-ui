import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { Center, rem, Skeleton, Text } from '@mantine/core';
import { Reader } from "@inshapardaz/qari/components/Reader";

// Local Import
import { languages } from '@/i18n';
import { useGetPeriodicalByIdQuery } from '@/store/slices/periodicals.api';
import { useGetArticleQuery, useGetArticleContentsQuery } from '@/store/slices/issues.api';
import Error from '@/components/error';
import useReaderSettings from "@/components/reader/useReaderSettings";
// -----------------------------------------
const PRIMARY_COL_HEIGHT = rem(300);
//--------------------------------------------
const IssueArticlePage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { libraryId, periodicalId, volumeNumber, issueNumber, articleNumber } = useParams();

    const { settings, updateSettings } = useReaderSettings();

    const {
        data: periodical
    } = useGetPeriodicalByIdQuery({
        libraryId,
        periodicalId
    });

    const {
        refetch: refetchArticle,
        data: article,
        isError: articleError,
        isFetching: loadingArticle,
    } = useGetArticleQuery({
        libraryId,
        periodicalId,
        volumeNumber,
        issueNumber,
        articleNumber
    });

    const {
        refetch: refetchContents,
        data: contents,
        isError: contentsError,
        isFetching: loadingContents,
    } = useGetArticleContentsQuery({
        libraryId,
        periodicalId,
        volumeNumber,
        issueNumber,
        articleNumber
    });

    // Article text carries no reliable direction metadata of its own, so take direction from
    // the periodical's own language instead, same approach as the book/writing readers.
    const direction = languages[periodical?.language]?.dir ?? 'auto';

    const issueLink = `/libraries/${libraryId}/periodicals/${periodicalId}/volumes/${volumeNumber}/issues/${issueNumber}`;

    // qari's <Reader> reloads the whole book (losing the in-progress reading position and
    // re-running its bookmarks/notes/progress load) whenever `source`/`bookInfo` change
    // identity - memoize both so a settings change (which re-renders this page) doesn't
    // churn them. `identifier` also gives this markdown source a stable key for qari's own
    // (localStorage-backed, since no custom progressAdapter is wired up here) reading
    // progress, so reopening the same article resumes where the reader left off instead of
    // every plain-markdown document colliding on the same unkeyed slot.
    const source = useMemo(
        () => (contents ? { type: 'markdown', content: contents.text } : null),
        [contents]
    );
    const bookInfo = useMemo(
        () => ({ title: article?.title, author: article?.authors?.map(a => a.name).join(', '), identifier: `issue-article-${article?.id}` }),
        [article?.id, article?.title, article?.authors]
    );

    if (loadingArticle || loadingContents) {
        return (<Skeleton height={PRIMARY_COL_HEIGHT} radius="md" />);
    }
    if (articleError || contentsError) {
        return (<Error title={t('issue.article.errors.loading.title')}
            detail={t('issue.article.errors.loading.subTitle')}
            onRetry={() => {
                refetchArticle();
                refetchContents();
            }} />)
    }
    if (!article || !contents) {
        return (<Center h={100}><Text>{t('issue.article.empty.detail')}</Text></Center>);
    }

    return (<div style={{ height: "calc(100vh - 64px)" }}>
        <Reader
            source={source}
            bookInfo={bookInfo}
            direction={direction}
            theme={settings.theme}
            fontFamily={settings.fontFamily}
            fontSize={settings.fontSize}
            justify={settings.justify}
            lineSpacing={settings.lineSpacing}
            letterSpacing={settings.letterSpacing}
            wordSpacing={settings.wordSpacing}
            margin={settings.margin}
            columns={settings.columns}
            scroll={settings.scroll}
            showPageDivider={settings.showPageDivider}
            invertImagesInDarkMode={settings.invertImagesInDarkMode}
            onSettingsChange={updateSettings}
            enableChapterList={false}
            enableBookmarks={false}
            enableNotes={false}
            enableSearch={false}
            showCloseButton
            onClose={() => navigate(issueLink)}
        />
    </div>)
}

export default IssueArticlePage;
