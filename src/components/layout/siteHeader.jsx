import PropTypes from 'prop-types';
import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';

// Ui Library imports
import { Box, Drawer, Group, Text } from '@mantine/core';

// Local imports
import classes from './appHeader.module.css';
import { LibraryContext } from '@/contexts';
import Logo from '@/components/logo';
import SearchBox from '@/components/search/searchBox';
import LibrarySwitcher from './librarySwitcher';
import Profile from './profile';
import MoreContent from './moreContent';
import CategoriesMenu from './categoriesMenu';
import AppSwitcher from './appSwitcher';
import SettingsDrawer from './settingsDrawer';

//----------------------------------------------

// Plain-link nav items, in the design's order (interleaved with the category menus below).
// Shelves are personal, so they're labelled as My Library; everything else is an Explore tab.
const NAV_ITEMS = [
    { key: 'authors', label: 'header.authors', path: 'explore/authors' },
    { key: 'series', label: 'header.series', path: 'explore/series' },
    { key: 'shelves', label: 'nav.myLibrary', path: 'my/shelves' },
];

// The one header used on every page, inside or outside a library. Inside a library it carries
// the content navigation (wide screens), language, search and profile. Theme/font controls live
// in the footer instead. On narrower screens the destinations move to the bottom tab bar (see
// BottomTabBar).
const SiteHeader = () => {
    const { t } = useTranslation();
    const { libraryId, library } = useContext(LibraryContext) ?? {};
    const inLibrary = Boolean(libraryId && library);
    const base = `/libraries/${libraryId}`;

    const brand = (
        <Text fw={700} fz={20} c="accent" truncate="end" maw={220} ms="xs">
            {inLibrary ? library.name : t('app')}
        </Text>
    );

    return (
        <Box>
            <header className={classes.header}>
                <Group justify="space-between" h="100%" wrap="nowrap" gap="md">
                    <Group h="100%" gap="lg" wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
                        <Logo home />
                        <Group gap={2} wrap="nowrap">
                            <NavLink to={inLibrary ? base : '/'} className={classes.brand} end>{brand}</NavLink>
                            {inLibrary && <LibrarySwitcher library={library} />}
                        </Group>

                        {inLibrary && (
                            <Group h="100%" gap={0} visibleFrom="md" wrap="nowrap" component="nav"
                                aria-label={t('nav.main')} className={classes.nav}>
                                <CategoriesMenu libraryId={libraryId} target="explore/books"
                                    title={t('header.books')} allLabel={t('books.allBooks')}
                                    countFunc={(i) => i.bookCount} />
                                <CategoriesMenu libraryId={libraryId} target="explore/writings"
                                    title={t('header.writings')} allLabel={t('writings.all')}
                                    countFunc={(i) => i.articleCount} />
                                <CategoriesMenu libraryId={libraryId} target="explore/poetry"
                                    title={t('header.poetry')} allLabel={t('poetries.all')}
                                    countFunc={(i) => i.poetryCount} />
                                {NAV_ITEMS.map((item) => (
                                    <NavLink key={item.key} to={`${base}/${item.path}`} className={classes.link}>
                                        {t(item.label)}
                                    </NavLink>
                                ))}
                                <CategoriesMenu libraryId={libraryId} target="explore/periodicals"
                                    title={t('header.periodicals')} allLabel={t('periodicals.all')}
                                    countFunc={(i) => i.periodicalCount} />
                            </Group>
                        )}
                    </Group>

                    <Group gap="xs" wrap="nowrap">
                        <AppSwitcher />
                        {inLibrary && <SearchBox />}
                        <Box visibleFrom="md"><SettingsDrawer /></Box>
                        <Box visibleFrom="md"><Profile /></Box>
                    </Group>
                </Group>
            </header>
        </Box>
    );
};

export const MoreDrawer = ({ opened, onClose }) => {
    const { t } = useTranslation();
    return (
        <Drawer opened={opened} onClose={onClose} position="bottom" size="auto" title={t('nav.more')} hiddenFrom="md" zIndex={1000000}>
            <MoreContent onNavigate={onClose} />
        </Drawer>
    );
};

MoreDrawer.propTypes = {
    opened: PropTypes.bool,
    onClose: PropTypes.func,
};

export default SiteHeader;
