import { useEffect, useRef, useState } from "react";

// Local imports
import { axiosPrivate } from "@/utils/axios.helpers";
import BookFormat from "@/models/bookFormat";
import { PageStatus } from "@/models";
import { useGetIssuePagesQuery } from "@/store/slices/issues.api";

async function fetchBinary(url) {
    const response = await axiosPrivate({ url, method: "get", responseType: "arraybuffer" });
    return response.data;
}

async function fetchText(url) {
    const response = await axiosPrivate({ url, method: "get", responseType: "text" });
    return response.data;
}

function findContent(issue, mimeType) {
    return issue?.contents?.find((c) => c.mimeType === mimeType);
}

function contentUrl(content) {
    return content?.links?.download ?? content?.links?.self;
}

// Synthetic "format" values (not real mimeTypes, unlike the BookFormat.* values) selecting
// the whole-issue's own fallback reading modes below.
const ARTICLES_FORMAT = "articles";
const PAGES_FORMAT = "pages";

// Resolves an issue + its articles into a `source` prop for qari's <Reader>, mirroring
// useBookReaderSource's priority: an already-published epub/pdf content file, else the
// issue's own articles concatenated into one markdown document (each titled by its own `#`
// heading, so qari's markdown parser auto-splits them into chapters), else - when neither
// exists but the issue has scanned pages - a "pages" source built from the page images
// themselves, grouped under their article headings.
//
// `format` optionally forces a specific BookFormat, or one of the synthetic values
// "articles"/"pages", instead of the default epub > pdf > articles > pages priority.
// `requestedArticleId` deep-links into a specific article - the matching chapter for
// "articles", or that article's first page's run for "pages". `t` is only used to title a
// page's run when it has no article (translation key `bookPage.pageLabel`).
export default function useIssueReaderSource(libraryId, periodicalId, volumeNumber, issueNumber, issue, articles, language, format, requestedArticleId, t) {
    const [source, setSource] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [initialChapter, setInitialChapter] = useState(undefined);

    const hasArticles = articles && articles.length > 0;
    const hasArticleContent = hasArticles && articles.some((a) => a.contents?.length > 0);
    const epubContent = findContent(issue, BookFormat.Epub);
    const pdfContent = findContent(issue, BookFormat.Pdf);
    const markdownContent = findContent(issue, BookFormat.Markdown) ?? findContent(issue, BookFormat.Text) ?? findContent(issue, BookFormat.Html);
    const articlesKey = hasArticles ? articles.map((a) => a.id).join(",") : "";
    const hasPages = issue?.pageCount > 0;

    const resolvedFormat =
        format ?? (epubContent ? BookFormat.Epub : pdfContent ? BookFormat.Pdf : hasArticleContent ? ARTICLES_FORMAT : hasPages ? PAGES_FORMAT : null);

    const needsPages = resolvedFormat === PAGES_FORMAT;

    const {
        data: pagesResult,
        error: errorLoadingPages,
        isFetching: loadingPages,
    } = useGetIssuePagesQuery({
        url: issue?.links?.pages,
        status: PageStatus.All,
        pageSize: issue?.pageCount,
    }, { skip: !needsPages || !issue?.links?.pages });

    const pages = pagesResult?.data;
    const pagesKey = pages && pages.length > 0 ? pages.map((p) => p.sequenceNumber).join(",") : "";

    const latest = useRef({ issue, articles, pages });
    latest.current = { issue, articles, pages };

    useEffect(() => {
        // The pages query above is a separate async data source from this effect - wait for
        // it to settle before resolving, so `pages` below is never stale/incomplete.
        if (needsPages && loadingPages) {
            return;
        }

        let cancelled = false;

        async function resolve() {
            const { issue, articles, pages } = latest.current;
            if (!issue || !resolvedFormat) {
                if (!cancelled) {
                    setSource(null);
                    setInitialChapter(undefined);
                    setLoading(false);
                }
                return;
            }

            setLoading(true);
            setError(null);
            setInitialChapter(undefined);

            try {
                if (resolvedFormat === BookFormat.Epub && epubContent) {
                    const data = await fetchBinary(contentUrl(epubContent));
                    if (!cancelled) setSource({ type: "epub", data });
                    return;
                }

                if (resolvedFormat === BookFormat.Pdf && pdfContent) {
                    const data = await fetchBinary(contentUrl(pdfContent));
                    if (!cancelled) setSource({ type: "pdf", data });
                    return;
                }

                if (resolvedFormat === BookFormat.Markdown && markdownContent) {
                    const content = await fetchText(contentUrl(markdownContent));
                    if (!cancelled) setSource({ type: "markdown", content });
                    return;
                }

                if (resolvedFormat === ARTICLES_FORMAT && hasArticleContent) {
                    const sortedArticles = articles.slice().sort((a, b) => a.sequenceNumber - b.sequenceNumber);
                    const articleContents = await Promise.all(
                        sortedArticles.map((article) =>
                            axiosPrivate({
                                url: `/libraries/${libraryId}/periodicals/${periodicalId}/volumes/${volumeNumber}/issues/${issueNumber}/articles/${article.sequenceNumber}/contents`,
                                method: "get",
                                params: { language },
                            }).then((response) => ({ article, content: response.data?.text ?? "" }))
                        )
                    );

                    if (requestedArticleId) {
                        const targetArticleId = Number(requestedArticleId);
                        const targetIndex = sortedArticles.findIndex((article) => article.id === targetArticleId);
                        if (!cancelled && targetIndex >= 0) setInitialChapter(targetIndex);
                    }

                    const markdown = articleContents.map(({ article, content }) => `# ${article.title}\n\n${content}`).join("\n\n");
                    if (!cancelled) setSource({ type: "markdown", content: markdown });
                    return;
                }

                if (resolvedFormat === PAGES_FORMAT) {
                    if (!pages?.length) {
                        if (!cancelled) setSource(null);
                        return;
                    }

                    // qari has no dedicated "page images" source: feeding it a markdown
                    // document of one image per page renders the scanned pages as a book.
                    // Consecutive pages sharing the same article are grouped under their
                    // article's own heading, so qari still auto-splits them into real
                    // chapters (see its markdown-parser) - this also gives a specific
                    // article's pages an index to jump to via `initialChapter`, rather than
                    // the whole thing being one giant chapter.
                    const sortedPages = pages.slice().sort((a, b) => a.sequenceNumber - b.sequenceNumber);
                    const runs = [];
                    for (const page of sortedPages) {
                        const articleId = page.articleId ?? null;
                        const last = runs[runs.length - 1];
                        if (last && last.articleId === articleId) {
                            last.pages.push(page);
                        } else {
                            runs.push({ articleId, pages: [page] });
                        }
                    }

                    const markdown = runs.map((run) => {
                        const title = run.pages[0].articleName || t?.("bookPage.pageLabel", { sequenceNumber: run.pages[0].sequenceNumber });
                        const images = run.pages.map((page) => `![${page.sequenceNumber}](${page.links?.image})`).join("\n\n");
                        return `# ${title}\n\n${images}`;
                    }).join("\n\n");

                    if (requestedArticleId) {
                        const targetArticleId = Number(requestedArticleId);
                        const targetRunIndex = runs.findIndex((run) => run.articleId === targetArticleId);
                        if (!cancelled && targetRunIndex >= 0) setInitialChapter(targetRunIndex);
                    }

                    if (!cancelled) setSource({ type: "markdown", content: markdown });
                    return;
                }

                if (!cancelled) setSource(null);
            } catch (err) {
                if (!cancelled) setError(err);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        resolve();

        return () => {
            cancelled = true;
        };
        // Deliberately depends on content ids, not the epubContent/pdfContent objects
        // themselves - see the comment above `hasArticles` in useBookReaderSource for why.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        libraryId,
        periodicalId,
        volumeNumber,
        issueNumber,
        issue?.id,
        hasArticles,
        articlesKey,
        epubContent?.id,
        pdfContent?.id,
        markdownContent?.id,
        language,
        resolvedFormat,
        pagesKey,
        requestedArticleId,
        loadingPages,
        needsPages,
    ]);

    return {
        source,
        error: error ?? (needsPages ? errorLoadingPages : null),
        loading: loading || (needsPages && loadingPages),
        initialChapter,
    };
}
