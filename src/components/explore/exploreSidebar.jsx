import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

// Ui Library imports
import { Anchor, Badge, Checkbox, Group, NavLink, Paper, Skeleton, Stack, Text, TextInput } from '@mantine/core';

// Local imports
import { useGetCategoriesQuery } from '@/store/slices/categories.api';
import PeriodicalFrequency from '@/models/periodicalFrequency';
import {
    IconBooks,
    IconFavorite,
    IconSearch,
    IconSliders,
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

// A category (or, for periodicals, frequency) rendered as a checkbox so a whole filter group
// reads as one list - only one is ever checked at a time, since the list is filtered by a single
// category/frequency query param.
const FilterCheckbox = ({ label, count, checked, onChange }) => (
    <Checkbox
        checked={checked}
        onChange={onChange}
        label={(
            <Group justify="space-between" wrap="nowrap" gap="xs" style={{ width: '100%' }}>
                <Text size="sm" truncate>{label}</Text>
                {count != null && <Badge size="sm" variant="light" color="gray" circle>{count}</Badge>}
            </Group>
        )}
        styles={{ body: { width: '100%' }, labelWrapper: { width: '100%' } }}
    />
);

FilterCheckbox.propTypes = {
    label: PropTypes.string,
    count: PropTypes.number,
    checked: PropTypes.bool,
    onChange: PropTypes.func,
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
}) => {
    const { t } = useTranslation();
    const base = `/libraries/${libraryId}`;
    const { data: categories, isFetching } = useGetCategoriesQuery({ libraryId }, { skip: !libraryId });
    const field = COUNT_FIELD[type];
    const items = (categories?.data ?? []).filter((c) => c[field] > 0);
    const hasFilter = Boolean(category || query || frequency || favorite || read);

    return (
        <Paper withBorder radius="md" className={classes.card}>
            <Stack gap="sm" className={classes.header}>
                <Group gap="xs">
                    <IconSliders height={18} />
                    <Text fw={700}>{t('exploreSidebar.filters')}</Text>
                </Group>
                {type === 'books' && (
                    <TextInput
                        key={query ?? ''}
                        defaultValue={query ?? ''}
                        placeholder={t('exploreSidebar.searchPlaceholder')}
                        leftSection={<IconSearch height={16} />}
                        aria-label={t('exploreSidebar.search')}
                        onKeyDown={(event) => { if (event.key === 'Enter') onQuery(event.currentTarget.value); }}
                        onBlur={(event) => { if (event.currentTarget.value !== (query ?? '')) onQuery(event.currentTarget.value); }} />
                )}
            </Stack>

            <Stack p="md" gap="lg">
                {type === 'periodicals' ? (
                    <Stack gap="xs">
                        <FilterCheckbox label={t('exploreSidebar.allFrequencies')} checked={!frequency} onChange={() => onFrequency(null)} />
                        {FREQUENCIES.map((key) => (
                            <FilterCheckbox key={key} label={t(`periodical.frequency.${key.toLowerCase()}`)}
                                checked={frequency === PeriodicalFrequency[key]}
                                onChange={() => onFrequency(PeriodicalFrequency[key])} />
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
                        <Stack gap="xs">
                            {items.map((c) => (
                                <FilterCheckbox key={c.id} label={c.name} count={c[field]}
                                    checked={String(category) === String(c.id)}
                                    onChange={() => onCategory(String(category) === String(c.id) ? null : c.id)} />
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
};

export default ExploreSidebar;
