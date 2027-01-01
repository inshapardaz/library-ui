import { useMemo } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

// Ui Library Import
import { Container, Group, rem, Skeleton, Stack } from "@mantine/core";
import { Reader } from "@inshapardaz/qari/components/Reader";

// Local imports
import { languages } from "@/i18n";
import { useGetArticleQuery, useGetArticleContentsQuery } from "@/store/slices/articles.api";
import Error from '@/components/error';
import FavoriteButton from '@/components/poetry/favoriteButton';
import ShareButton from '@/components/detail/shareButton';
import useReaderSettings from "@/components/reader/useReaderSettings";
//----------------------------------
const getLanguage = (article, language) => {
    if (article && article.contents && article.contents[0]) {
        if (language) {
            var foundContent = article.contents.find(d => d.language === language);
            return foundContent?.language ?? 'ur';
        }
        return article.contents[0].language;
    }

    return 'ur';
}

//----------------------------------
const PoetryPage = () => {
    const { t } = useTranslation();
    const { libraryId, poetryId } = useParams();
    const [searchParams] = useSearchParams();
    const language = searchParams.get("language") ?? 'ur';

    const { settings, updateSettings } = useReaderSettings();

    const {
        refetch,
        data: article,
        isError: isErrorLoadingArticle,
        isFetching: isLoadingArticle,
    } = useGetArticleQuery({
        libraryId, articleId: poetryId
    });

    const {
        refetch: refetchContent,
        data: articleContent,
        isError: isErrorLoadingContent,
        isFetching: isLoadingContent,
    } = useGetArticleContentsQuery({
        libraryId,
        articleId: poetryId,
        language: getLanguage(article, language)
    }, {
        skip: isLoadingArticle || isErrorLoadingArticle || !libraryId || poetryId === null || getLanguage(article, language) == null
    });

    // Poetry carries no reliable direction metadata of its own, so take direction from the
    // content's own language instead, same approach as the book/issue readers.
    const direction = languages[getLanguage(article, language)]?.dir ?? 'auto';

    // qari's <Reader> reloads the whole book (losing the in-progress reading position and
    // re-running its bookmarks/notes/progress load) whenever `source`/`bookInfo` change
    // identity - memoize both so a settings change (which re-renders this page) doesn't
    // churn them. `identifier` also gives this markdown source a stable key for qari's own
    // (localStorage-backed, since no custom progressAdapter is wired up here) reading
    // progress, so reopening the same poem resumes where the reader left off instead of
    // every plain-markdown document colliding on the same unkeyed slot.
    const source = useMemo(
        () => (articleContent ? { type: 'markdown', content: articleContent.text } : null),
        [articleContent]
    );
    const bookInfo = useMemo(
        () => ({ title: article?.title, author: article?.authors?.map(a => a.name).join(', '), identifier: `poetry-${poetryId}` }),
        [article?.title, article?.authors, poetryId]
    );

    if (isLoadingArticle || isLoadingContent) {
        return (<Container fluid mt="sm">
            <Stack>
                {
                    Array(20).fill(1).map((e, index) => <Skeleton key={index} height={rem(24)} radius="md" />)
                }
            </Stack>
        </Container>);
    }

    if (isErrorLoadingArticle || isErrorLoadingContent) {
        return (<Container fluid mt="sm">
            <Error title={t('poetry.error.loading.title')}
                detail={t('poetry.error.loading.detail')}
                onRetry={() => { refetch() && refetchContent() }} />
        </Container>)
    }

    return (<Stack h="calc(100vh - 64px)" gap={0}>
        <Group justify="end" px="md" py={4} gap="xs">
            <FavoriteButton poetry={article} size={24} />
            <ShareButton title={article?.title} />
        </Group>
        <div style={{ flex: 1, minHeight: 0 }}>
            {source && (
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
                />
            )}
        </div>
    </Stack>)

}

export default PoetryPage;
