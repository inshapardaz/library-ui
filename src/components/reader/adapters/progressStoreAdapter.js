import { store } from "@/store";
import { booksApi } from "@/store/slices/books.api";
import { chapterIdToPosition, positionToChapterId } from "@/utils/epubBuilder";

// qari's markdown parser (used for the "pages" scanned-images source built by
// useBookReaderSource.js) ids its auto-split chapters "chapter-{N}" (0-based, in document
// order) - a different scheme from the "chap{N}" one the epub path above uses, and one this
// file doesn't own, so it's matched separately rather than folded into chapterIdToPosition.
const MARKDOWN_CHAPTER_ID_PATTERN = /^chapter-(\d+)$/;

function markdownChapterIdToIndex(chapterId) {
    const match = MARKDOWN_CHAPTER_ID_PATTERN.exec(chapterId ?? "");
    return match ? Number(match[1]) : null;
}

// qari's PDF parser treats each page as its own chapter, id'd "page-{N}" (1-based) - there is
// no backend chapter/page entity for a raw PDF upload to point at, so the page NUMBER itself
// is saved as the progressId (see useBookReaderSource.js's matching resume-side logic, which
// reads it straight back as a 0-based chapter index rather than through chapterId matching).
const PDF_PAGE_ID_PATTERN = /^page-(\d+)$/;

function pdfChapterIdToPageNumber(chapterId) {
    const match = PDF_PAGE_ID_PATTERN.exec(chapterId ?? "");
    return match ? Number(match[1]) : null;
}

// Bridges qari's CustomProgressStoreAdapter to the real backend endpoint
// (POST /libraries/{libraryId}/my/books/{bookId}, body {progressType, progressId, progressValue}).
//
// qari's ReadingProgressRecord.chapterId is a string ("chap{N}" for any epub this app fed
// it, whether server-published or client-assembled - see epubBuilder.js). We recover the
// 1-based chapter position N and use `chapters[N - 1].id` as the backend's numeric
// ProgressId. For the "pages" scanned-images source (see useBookReaderSource.js), the id is
// instead qari's own markdown-chapter scheme ("chapter-{N}", 0-based) - resolved via
// `pagesRuns` (the same run grouping used to build that markdown) to the real page id of the
// run's first page, saved as `progressType: 'Pages'`. For a raw PDF file, qari's own
// "page-{N}" (1-based) scheme is used, with the page number itself as the progressId (there
// is no backend page entity to point at). For any other flat (non-chaptered) markdown
// source, there is no way to recover a position at all, so we fall back to
// `progressType: 'File'` using the book's content id (percentage only, not resumable).
//
// `bookRef` is a ref (not book/chapters directly) so this adapter object's identity stays
// stable across re-renders even as the book/chapters data refreshes - qari's <Reader>
// re-runs its load effect whenever the adapter prop's identity changes, so churning it on
// every RTK Query refetch would keep restarting (and losing) in-flight loads.
export default function createProgressStoreAdapter(libraryId, bookRef) {
    function resolveProgressTarget(chapterId) {
        const { book, chapters, pagesRuns } = bookRef.current;
        const position = chapterIdToPosition(chapterId);
        const chapter = position != null ? chapters?.[position - 1] : null;
        if (chapter) {
            return { progressType: "Chapter", progressId: chapter.id };
        }

        const runIndex = markdownChapterIdToIndex(chapterId);
        const firstPage = runIndex != null ? pagesRuns?.[runIndex]?.pages?.[0] : null;
        if (firstPage) {
            return { progressType: "Pages", progressId: firstPage.id };
        }

        const pdfPageNumber = pdfChapterIdToPageNumber(chapterId);
        if (pdfPageNumber != null) {
            return { progressType: "Pages", progressId: pdfPageNumber };
        }

        const content = book?.contents?.[0];
        return { progressType: "File", progressId: content?.id ?? 0 };
    }

    return {
        async save(progress) {
            const { book } = bookRef.current;
            const { progressType, progressId } = resolveProgressTarget(progress.chapterId);
            await store
                .dispatch(
                    booksApi.endpoints.updateReadingProgress.initiate({
                        libraryId,
                        bookId: book.id,
                        progressType,
                        progressId,
                        progressValue: progress.percentage,
                    })
                )
                .unwrap();
        },
        async load() {
            const { book, chapters } = bookRef.current;
            const readProgress = book?.readProgress;
            if (!readProgress) {
                return null;
            }

            let chapterId;
            if (readProgress.progressType === "Chapter") {
                const position = chapters?.findIndex((c) => c.id === readProgress.progressId);
                chapterId = position != null && position >= 0 ? positionToChapterId(position + 1) : undefined;
            }

            return {
                bookId: book.id,
                chapterId,
                position: 0,
                percentage: readProgress.progressValue ?? 0,
                updatedAt: new Date().toISOString(),
            };
        },
        async remove() {
            // No dedicated delete endpoint; there is nothing to do here today.
        },
    };
}
