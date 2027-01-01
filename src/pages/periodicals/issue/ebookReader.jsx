import { useCallback, useMemo } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

// UI library imports
import { Container, Skeleton, Stack, rem } from "@mantine/core";
import { Reader } from "@inshapardaz/qari/components/Reader";

// Local imports
import { languages } from "@/i18n";
import { useGetPeriodicalByIdQuery } from "@/store/slices/periodicals.api";
import { useGetIssueQuery, useGetIssueArticlesQuery } from "@/store/slices/issues.api";
import useIssueReaderSource from "@/components/reader/useIssueReaderSource";
import useReaderSettings from "@/components/reader/useReaderSettings";
import Error from "@/components/error";
//------------------------------------------------------

const IssueEBookReaderPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { libraryId, periodicalId, volumeNumber, issueNumber } = useParams();
    const [searchParams] = useSearchParams();
    const format = searchParams.get("format");
    const requestedArticleId = searchParams.get("articleId");

    const {
        data: periodical,
        error: errorLoadingPeriodical,
        isLoading: loadingPeriodical,
        refetch: refetchPeriodical,
    } = useGetPeriodicalByIdQuery({ libraryId, periodicalId });

    const language = useMemo(() => periodical?.language ?? "ur", [periodical]);
    const direction = languages[periodical?.language]?.dir ?? "auto";

    const {
        data: issue,
        error: errorLoadingIssue,
        isLoading: loadingIssue,
        refetch: refetchIssue,
    } = useGetIssueQuery({ libraryId, periodicalId, volumeNumber, issueNumber });

    const {
        data: articlesResult,
        error: errorLoadingArticles,
        isLoading: loadingArticles,
        refetch: refetchArticles,
    } = useGetIssueArticlesQuery({ libraryId, periodicalId, volumeNumber, issueNumber });

    const articles = articlesResult?.data;

    const { source, error: errorResolvingSource, loading: loadingSource } = useIssueReaderSource(
        libraryId,
        periodicalId,
        volumeNumber,
        issueNumber,
        issue,
        articles,
        language,
        format,
        requestedArticleId,
        t
    );

    const { settings, updateSettings } = useReaderSettings();

    const issueLink = `/libraries/${libraryId}/periodicals/${periodicalId}/volumes/${volumeNumber}/issues/${issueNumber}`;

    // qari's <Reader> reloads the whole book (losing the in-progress reading position and
    // re-running its bookmarks/notes/progress load) whenever `bookInfo` changes identity -
    // memoize it so a settings change (which re-renders this page) doesn't churn it.
    // `identifier` also gives this issue a stable key for qari's own (localStorage-backed,
    // since no custom progressAdapter is wired up here) reading progress, so reopening the
    // same issue resumes where the reader left off instead of every plain-markdown document
    // colliding on the same unkeyed slot.
    const bookInfo = useMemo(
        () => ({ title: issue?.title ?? periodical?.title, author: periodical?.title, identifier: `issue-${issue?.id}` }),
        [issue?.title, issue?.id, periodical?.title]
    );

    const handleClose = useCallback(() => {
        navigate(issueLink);
    }, [navigate, issueLink]);

    if (loadingPeriodical || loadingIssue || loadingArticles || loadingSource) {
        return (
            <Container fluid mt="sm">
                <Stack>
                    {Array(20).fill(1).map((e, index) => (
                        <Skeleton key={index} height={rem(24)} radius="md" />
                    ))}
                </Stack>
            </Container>
        );
    }

    if (errorLoadingPeriodical || errorLoadingIssue || errorLoadingArticles || errorResolvingSource || !source) {
        return (
            <Container fluid mt="sm">
                <Error
                    title={t("issue.error.loading.title")}
                    detail={t("issue.error.loading.detail")}
                    onRetry={() => {
                        refetchPeriodical();
                        refetchIssue();
                        refetchArticles();
                    }}
                />
            </Container>
        );
    }

    return (
        <div style={{ height: "calc(100vh - 64px)" }}>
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
                pdfZoom={settings.pdfZoom}
                onSettingsChange={updateSettings}
                showCloseButton
                onClose={handleClose}
                onError={(e) => console.error(e)}
            />
        </div>
    );
};

export default IssueEBookReaderPage;
