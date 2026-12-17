import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

// Ui Library imports
import { Anchor, CloseButton, Group, NavLink, Paper, Skeleton, Stack, Text, TextInput } from '@mantine/core';

// Local imports
import { useGetCategoriesQuery } from '@/store/slices/categories.api';
import PeriodicalFrequency from '@/models/periodicalFrequency';
import {
    IconAuthors,
    IconBooks,
    IconFavorite,
    IconPoetries,
    IconSearch,
    IconSliders,
    IconWriting,
} from '@/components/icon';
import classes from './exploreSidebar.module.css';

//------------------------------

const COUNT_FIELD = {
    books: 'bookCount',
    writings: 'articleCount',
    poetry: 'poetryCount',
    periodicals: 'periodicalCount',
};

const TITLE_KEYS = { writings: 'header.writings', poetry: 'header.poetry' };

const FREQUENCIES = Object.keys(PeriodicalFrequency).filter((key) => key !== 'All');

const AUTHOR_TYPES = [
    { value: 'writer', labelKey: 'exploreSidebar.writerType', icon: <IconWriting height={18} /> },
    { value: 'poet', labelKey: 'exploreSidebar.poetType', icon: <IconPoetries height={18} /> },
];

const SidebarLink = ({ icon, label, count, active, to, onClick }) => (
    <NavLink
        component={to ? Link : undefined}
        to={to}
        onClick={onClick}
        active={active}
        label={label}
        leftSection={icon}
        rightSection={count != null ? <Text size="xs" c="dimmed">{count}</Text> : null}
        variant="subtle"
        style={{ borderRadius: 'var(--mantine-radius-sm)' }}
    />
);

SidebarLink.propTypes = {
    icon: PropTypes.node,
    label: PropTypes.string,
    count: PropTypes.number,
    active: PropTypes.bool,
    to: PropTypes.string,
    onClick: PropTypes.func,
};

// The filters beside an Explore listing (desktop): quick links to the reader's own lists,
// search, and the categories (or, for periodicals, the publication frequency) - presented as a
// bordered "Filters" card with a collapsible section per group.
const ExploreSidebar = ({
    libraryId, type,
    category, onCategory,
    query, onQuery,
    frequency, onFrequency,
    favorite, onFavorite,
    read, onRead,
    authorType, onAuthorType,
}) => {
    const { t } = useTranslation();
    const base = `/libraries/${libraryId}`;
    const { data: categories, isFetching } = useGetCategoriesQuery({ libraryId }, { skip: !libraryId || type === 'authors' });
    const field = COUNT_FIELD[type];
    const items = (categories?.data ?? []).filter((c) => c[field] > 0);
    const hasFilter = Boolean(category || query || frequency || favorite || read);

    // Controlled so the clear button can appear as soon as there's text, not only once the
    // search is committed - kept in sync with the query param when it changes elsewhere (e.g.
    // the "All" link resetting it).
    const [searchText, setSearchText] = useState(query ?? '');
    useEffect(() => { setSearchText(query ?? ''); }, [query]);

    return (
        <Paper withBorder radius="md" className={classes.card}>
            <Stack gap="sm" className={classes.header}>
                <Group gap="xs">
                    <IconSliders height={18} />
                    <Text fw={700}>{t('exploreSidebar.filters')}</Text>
                </Group>
                {(type === 'books' || type === 'writings' || type === 'poetry' || type === 'authors' || type === 'periodicals') && (
                    <TextInput
                        value={searchText}
                        placeholder={
                            type === 'authors' ? t('exploreSidebar.searchPlaceholderName')
                                : (type === 'writings' || type === 'poetry' || type === 'periodicals') ? t('exploreSidebar.searchPlaceholderTitle')
                                    : t('exploreSidebar.searchPlaceholder')
                        }
                        leftSection={<IconSearch height={16} />}
                        aria-label={t('exploreSidebar.search')}
                        onChange={(event) => setSearchText(event.currentTarget.value)}
                        onKeyDown={(event) => { if (event.key === 'Enter') onQuery(event.currentTarget.value); }}
                        onBlur={(event) => { if (event.currentTarget.value !== (query ?? '')) onQuery(event.currentTarget.value); }}
                        rightSection={searchText && (
                            <CloseButton onClick={() => { setSearchText(''); onQuery(''); }} aria-label={t('actions.close')} />
                        )} />
                )}
            </Stack>

            <Stack p="md" gap="lg">
                {type === 'periodicals' ? (
                    <Stack gap={2}>
                        <SidebarLink label={t('exploreSidebar.allFrequencies')} active={!frequency} onClick={() => onFrequency(null)} />
                        {FREQUENCIES.map((key) => (
                            <SidebarLink key={key} label={t(`periodical.frequency.${key.toLowerCase()}`)}
                                active={frequency === PeriodicalFrequency[key]}
                                onClick={() => onFrequency(PeriodicalFrequency[key])} />
                        ))}
                    </Stack>
                ) : type === 'authors' ? (
                    <Stack gap={2}>
                        <SidebarLink icon={<IconAuthors height={18} />} label={t('exploreSidebar.allAuthorTypes')}
                            active={!authorType} onClick={() => onAuthorType(null)} />
                        {AUTHOR_TYPES.map((item) => (
                            <SidebarLink key={item.value} icon={item.icon} label={t(item.labelKey)}
                                active={authorType === item.value}
                                onClick={() => onAuthorType(authorType === item.value ? null : item.value)} />
                        ))}
                    </Stack>
                ) : (
                    <>
                        <Stack gap={2}>
                            <SidebarLink icon={<IconFavorite height={18} />} label={t('myLibrary.sections.favorites')}
                                active={favorite === 'true'}
                                onClick={() => onFavorite(favorite !== 'true')} />
                            {type === 'books' && (
                                <SidebarLink icon={<IconBooks height={18} />} label={t('exploreSidebar.recentReads')}
                                    active={read === 'true'}
                                    onClick={() => onRead(read !== 'true')} />
                            )}
                            <SidebarLink icon={<IconBooks height={18} />}
                                label={type === 'books' ? t('books.allBooks') : t('literature.all', { noun: t(TITLE_KEYS[type]).toLowerCase() })}
                                active={!hasFilter}
                                onClick={() => { onCategory(null); onQuery(''); onFavorite(false); onRead(false); }} />
                        </Stack>

                        {type === 'books' && (
                            <Anchor component={Link} to={`${base}/search/advanced`} size="sm" fw={600}>
                                <Group gap={6} wrap="nowrap"><IconSliders height={16} />{t('exploreSidebar.advancedSearch')}</Group>
                            </Anchor>
                        )}

                        {isFetching && <Skeleton height={28} radius="xl" />}
                        <Stack gap={2}>
                            {items.map((c) => (
                                <SidebarLink key={c.id} label={c.name} count={c[field]}
                                    active={String(category) === String(c.id)}
                                    onClick={() => onCategory(String(category) === String(c.id) ? null : c.id)} />
                            ))}
                        </Stack>
                    </>
                )}
            </Stack>
        </Paper>
    );
};

ExploreSidebar.propTypes = {
    libraryId: PropTypes.string,
    type: PropTypes.string.isRequired,
    category: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    onCategory: PropTypes.func.isRequired,
    query: PropTypes.string,
    onQuery: PropTypes.func.isRequired,
    frequency: PropTypes.string,
    onFrequency: PropTypes.func,
    favorite: PropTypes.string,
    onFavorite: PropTypes.func.isRequired,
    read: PropTypes.string,
    onRead: PropTypes.func.isRequired,
    authorType: PropTypes.string,
    onAuthorType: PropTypes.func,
};

export default ExploreSidebar;
