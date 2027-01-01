import { useEffect, useRef, useState } from "react";

// Local imports
import { axiosPrivate } from "@/utils/axios.helpers";
import BookFormat from "@/models/bookFormat";
import { PageStatus } from "@/models";
import { buildEpubFromChapters } from "@/utils/epubBuilder";
import { useGetBookPagesQuery } from "@/store/slices/books.api";

async function fetchBinary(url) {
    const response = await axiosPrivate({ url, method: "get", responseType: "arraybuffer" });
    return response.data;
}

async function fetchText(url) {
    const response = await axiosPrivate({ url, method: "get", responseType: "text" });
    return response.data;
}

function findContent(book, mimeType) {
    return book?.contents?.find((c) => c.mimeType === mimeType);
}

function contentUrl(content) {
    return content?.links?.download ?? content?.links?.self;
}

// Synthetic "format" value (not a real mimeType, unlike the BookFormat.* values) selecting
// the scanned-page-images fallback below.
const PAGES_FORMAT = "pages";

// Resolves a book + its chapters (if any) into a `source` prop for qari's <Reader>,
// preferring an already-published epub/pdf/markdown content file over assembling one
// client-side. See epubBuilder.js for why chapter-based books with no published epub get
// one built on the fly instead of streamed chapter-by-chapter. When none of those are
// available but the book has scanned pages, falls back to a "pages" source built from the
// page images themselves, grouped under their chapter headings.
//
// `format` optionally forces a specific BookFormat (from the book-page format picker) - or
// the synthetic value "pages" - instead of the default epub > pdf > pages > markdown > text
// priority. `requestedChapterId` deep-links into a specific chapter's first page
// within the pages source; it has no effect for the other formats (see
// utils/epubBuilder.js's chapterIdToPosition/positionToChapterId for how to deep-link into
// a specific chapter of an epub/markdown-as-chapters source instead). `t` is only used to
// title a page's run when it has no chapter (translation key `bookPage.pageLabel`).
export default function useBookReaderSource(libraryId, book, chapters, language, format, requestedChapterId, t) {
    const [source, setSource] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [initialChapter, setInitialChapter] = useState(undefined);
    // The pages-format markdown's run grouping, kept around only so the caller can thread it
    // into progressStoreAdapter.js - qari's own chapter ids for this synthetic markdown (e.g.
    // "chapter-3") don't match the "chap{N}" scheme the adapter otherwise assumes, so it needs
    // this table to resolve a run back to a real page id when saving progress for this format.
    const [pagesRuns, setPagesRuns] = useState(null);

    // `book`/`chapters` are re-fetched (new object identity) whenever any RTK Query tag
    // they depend on is invalidated for reasons unrelated to the reader (e.g. a favorite
    // toggle elsewhere). Only re-resolve the source when data that actually affects it
    // changes, tracked via these primitive keys - not the object references themselves.
    const hasChapters = chapters && chapters.length > 0;
    const epubContent = findContent(book, BookFormat.Epub);
    const pdfContent = findContent(book, BookFormat.Pdf);
    const markdownContent = findContent(book, BookFormat.Markdown) ?? findContent(book, BookFormat.Html);
    const textContent = findContent(book, BookFormat.Text);
    const chapterKey = hasChapters ? chapters.map((c) => c.chapterNumber).join(",") : "";
    const hasPages = book?.pageCount > 0;

    // Preference order when no explicit `format` is requested: epub (published, or built on
    // the fly from chapters) > pdf > scanned pages > markdown > plain text.
    const resolvedFormat =
        format ??
        (epubContent
            ? BookFormat.Epub
            : pdfContent
                ? BookFormat.Pdf
                : hasChapters
                    ? BookFormat.Epub
                    : hasPages
                        ? PAGES_FORMAT
                        : markdownContent
                            ? BookFormat.Markdown
                            : textContent
                                ? BookFormat.Text
                                : null);

    const needsPages = resolvedFormat === PAGES_FORMAT;

    const {
        data: pagesResult,
        error: errorLoadingPages,
        isFetching: loadingPages,
    } = useGetBookPagesQuery({
        libraryId,
        bookId: book?.id,
        status: PageStatus.All,
        pageSize: book?.pageCount,
    }, { skip: !needsPages || !book?.id });

    const pages = pagesResult?.data;
    const pagesKey = pages && pages.length > 0 ? pages.map((p) => p.sequenceNumber).join(",") : "";

    const latest = useRef({ book, chapters, pages });
    latest.current = { book, chapters, pages };

    useEffect(() => {
        // The pages query above is a separate async data source from this effect - wait for
        // it to settle before resolving, so `pages` below is never stale/incomplete.
        if (needsPages && loadingPages) {
            return;
        }

        let cancelled = false;

        async function resolve() {
            const { book, chapters, pages } = latest.current;
            if (!book || !resolvedFormat) {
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
            setPagesRuns(null);

            try {
                if (resolvedFormat === BookFormat.Epub && epubContent) {
                    const data = await fetchBinary(contentUrl(epubContent));
                    if (!cancelled) setSource({ type: "epub", data });
                    return;
                }

                if (resolvedFormat === BookFormat.Pdf && pdfContent) {
                    // A PDF has no backend chapter entity to resume to - qari treats each PDF
                    // page as its own internal chapter ("page-{N}", 1-based, see
                    // progressStoreAdapter.js's save side), so resume by position (the saved
                    // page number as a 0-based chapter index) rather than any id string.
                    if (book.readProgress?.progressType === "Pages") {
                        const pageNumber = book.readProgress.progressId;
                        if (!cancelled && pageNumber > 0) setInitialChapter(pageNumber - 1);
                    }
                    const data = await fetchBinary(contentUrl(pdfContent));
                    if (!cancelled) setSource({ type: "pdf", data });
                    return;
                }

                if (resolvedFormat === BookFormat.Markdown && markdownContent) {
                    const content = await fetchText(contentUrl(markdownContent));
                    if (!cancelled) setSource({ type: "markdown", content });
                    return;
                }

                if (resolvedFormat === BookFormat.Text && textContent) {
                    // qari's markdown renderer handles plain text fine - render it the same
                    // way as the Markdown branch above.
                    const content = await fetchText(contentUrl(textContent));
                    if (!cancelled) setSource({ type: "markdown", content });
                    return;
                }

                if (resolvedFormat === BookFormat.Epub && hasChapters) {
                    const chapterContents = await Promise.all(
                        chapters.map((chapter) =>
                            axiosPrivate({
                                url: `/libraries/${libraryId}/books/${book.id}/chapters/${chapter.chapterNumber}/contents`,
                                method: "get",
                                params: { language },
                            }).then((response) => ({ title: chapter.title, content: response.data?.text ?? "" }))
                        )
                    );
                    const data = await buildEpubFromChapters(book, chapterContents);
                    if (!cancelled) setSource({ type: "epub", data });
                    return;
                }

                if (resolvedFormat === PAGES_FORMAT) {
                    if (!pages?.length) {
                        if (!cancelled) setSource(null);
                        return;
                    }

                    // qari has no dedicated "page images" source: feeding it a markdown
                    // document of one image per page renders the scanned pages as a book.
                    // Consecutive pages sharing the same book chapter are grouped under
                    // their chapter's own heading, so qari still auto-splits them into real
                    // chapters (see its markdown-parser) - this also gives a specific
                    // chapter's pages an index to jump to via `initialChapter`, rather than
                    // the whole thing being one giant chapter.
                    const sortedPages = pages.slice().sort((a, b) => a.sequenceNumber - b.sequenceNumber);
                    const runs = [];
                    for (const page of sortedPages) {
                        const chapterId = page.chapterId ?? null;
                        const last = runs[runs.length - 1];
                        if (last && last.chapterId === chapterId) {
                            last.pages.push(page);
                        } else {
                            runs.push({ chapterId, pages: [page] });
                        }
                    }

                    const markdown = runs.map((run) => {
                        const title = run.pages[0].chapterTitle || t?.("bookPage.pageLabel", { sequenceNumber: run.pages[0].sequenceNumber });
                        const images = run.pages.map((page) => `![${page.sequenceNumber}](${page.links?.image})`).join("\n\n");
                        return `# ${title}\n\n${images}`;
                    }).join("\n\n");

                    if (!cancelled) setPagesRuns(runs);

                    if (requestedChapterId) {
                        const targetChapterId = Number(requestedChapterId);
                        const targetRunIndex = runs.findIndex((run) => run.chapterId === targetChapterId);
                        if (!cancelled && targetRunIndex >= 0) setInitialChapter(targetRunIndex);
                    } else if (book.readProgress) {
                        // No explicit chapter was requested - resume from the book's own saved
                        // progress instead, by position (run index) rather than qari's own
                        // chapterId string, so it works regardless of qari's internal id
                        // scheme for this synthetic markdown. See progressStoreAdapter.js for
                        // the matching save-side logic that produces this progressId.
                        const { progressType, progressId } = book.readProgress;
                        const targetRunIndex =
                            progressType === "Pages"
                                ? runs.findIndex((run) => run.pages.some((p) => p.id === progressId))
                                : progressType === "Chapter"
                                    ? runs.findIndex((run) => run.chapterId === progressId)
                                    : -1;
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
        // Deliberately depends on content ids, not the epubContent/pdfContent/markdownContent
        // objects themselves - see the comment above `hasChapters` for why.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        libraryId,
        book?.id,
        hasChapters,
        chapterKey,
        epubContent?.id,
        pdfContent?.id,
        markdownContent?.id,
        textContent?.id,
        language,
        resolvedFormat,
        pagesKey,
        requestedChapterId,
        loadingPages,
        needsPages,
    ]);

    return {
        source,
        error: error ?? (needsPages ? errorLoadingPages : null),
        loading: loading || (needsPages && loadingPages),
        initialChapter,
        pagesRuns,
    };
}
