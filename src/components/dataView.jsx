import PropTypes from 'prop-types';

// Ui Library Imports
import { useLocalStorage } from '@mantine/hooks';
import {
    Center,
    Grid,
    Group,
    Pagination,
    SimpleGrid,
    Skeleton,
    Stack,
    Text,
    Title
} from "@mantine/core";

// Local imports
import LayoutToggle from '@/components/layoutToggle';
import Error from './error';
import If from '@/components/if';
import SearchInput from '@/components/searchInput';
import classes from './dataView.module.css';

//------------------------------

const DataView = ({
    title,
    actions = null,
    emptyText,
    dataSource = null,
    isFetching = false,
    isError = false,
    errorTitle = '',
    errorDetail = '',
    showViewToggle = true,
    viewToggleKey,
    defaultView = 'card',
    showSearch,
    searchValue,
    showPagination = true,
    extraFilters = null,
    onSearchChanged = () => { },
    cardRender = () => null,
    listItemRender = () => null,
    onReload = () => { },
    onPageChanged = () => { },
    cols = { base: 1, sm: 2, md: 3, lg: 4 },
    spacing = { base: 10, sm: 'xl' },
    verticalSpacing = { base: 'md', sm: 'xl' },
    // Pages without a sidebar (e.g. series) have nothing to balance the search/view-toggle group
    // against, so "space-between" just pushes the view toggle to the far end of a mostly empty
    // row - "flex-start" keeps them together, next to the search box, instead.
    controlsAlign = 'space-between',
}) => {
    const [viewType, setViewType] = useLocalStorage({
        key: viewToggleKey,
        defaultValue: defaultView,
    });

    const toggleViewType = () =>
        setViewType((current) =>
            current === 'card' ? 'list' : 'card'
        );

    let content = null;
    const hasMultiplePages = (dataSource?.pageCount ?? 0) > 1;
    const pageination = (<Pagination siblings={2}
        total={dataSource?.pageCount}
        defaultValue={dataSource?.currentPageIndex}
        onChange={onPageChanged}
        withControls
        withEdges
        hideWithOnePage
    />)

    if (isFetching) {
        if (viewType == 'card') {
            content = (
                <SimpleGrid
                    cols={{ base: 1, sm: 2, md: 3, lg: 4 }}
                    spacing={{ base: 10, sm: 'xl' }}
                    verticalSpacing={{ base: 'md', sm: 'xl' }}
                >
                    {Array(12).fill(1).map((_, index) => <Skeleton key={index} height={327} />)}
                </SimpleGrid>)
        } else {
            content = (
                <Stack align="stretch"
                    justify="center"
                    gap="md">
                    {Array(12).fill(1).map((_, index) => <Skeleton key={index} height={75} m={4} />)}
                </Stack>)
        }
    } else if (isError) {
        content = (
            <Error title={errorTitle}
                detail={errorDetail}
                onRetry={onReload} />)
    } else if (dataSource && dataSource.data.length > 0) {
        if (viewType == 'card') {
            content = (<Stack gap="sm">
                <SimpleGrid
                    cols={cols}
                    spacing={spacing}
                    verticalSpacing={verticalSpacing}
                >
                    {dataSource.data.map(item => cardRender(item))}
                </SimpleGrid>
                <If condition={showPagination && hasMultiplePages}>
                    <Center className={classes.controlsRow}>
                        {pageination}
                    </Center>
                </If>
            </Stack>);
        } else {
            content = (
                <Stack gap="sm">
                    <Stack align="stretch"
                        justify="center"
                        gap="md">
                        {dataSource.data.map(item => listItemRender(item))}
                    </Stack>
                    <If condition={showPagination && hasMultiplePages}>
                        <Center className={classes.controlsRow}>
                            {pageination}
                        </Center>
                    </If>
                </Stack>)
        }
    } else {
        content = (<Center h={100}><Text>{emptyText}</Text></Center>)
    }
    const controls = (
        <Grid gutter="xs" align="center" className={classes.controlsRow}>
            <Grid.Col span="auto">
                <Title order={3}>{title}</Title>
                <If condition={actions}>
                    {actions}
                </If>
            </Grid.Col>
            <Grid.Col span="auto"></Grid.Col>
            <Grid.Col span="contents" visibleFrom="sm">
                <Group justify={controlsAlign}>
                    <If condition={showSearch}>
                        <SearchInput query={searchValue} onQueryChanged={onSearchChanged} />
                    </If>
                    <If condition={extraFilters}>
                        {extraFilters}
                    </If>
                    <If condition={showViewToggle}>
                        <LayoutToggle value={viewType} onChange={toggleViewType} />
                    </If>
                </Group>
            </Grid.Col>
            <Grid.Col hiddenFrom="sm">
                <Group justify={controlsAlign}>
                    <If condition={showSearch}>
                        <SearchInput query={searchValue} onQueryChanged={onSearchChanged} />
                    </If>
                    <If condition={extraFilters}>
                        {extraFilters}
                    </If>
                    <If condition={showViewToggle}>
                        <LayoutToggle value={viewType} onChange={toggleViewType} />
                    </If>
                </Group>
            </Grid.Col>
        </Grid>
    );

    return (
        <Stack gap="sm">
            {controls}
            {content}
        </Stack>
    )
}

DataView.propTypes = {
    defaultView: PropTypes.oneOf(['card', 'list']),
    title: PropTypes.string,
    actions: PropTypes.any,
    emptyText: PropTypes.string,
    dataSource: PropTypes.shape({
        pageSize: PropTypes.number,
        pageCount: PropTypes.number,
        currentPageIndex: PropTypes.number,
        totalCount: PropTypes.number,
        data: PropTypes.array,
    }),
    isFetching: PropTypes.bool,
    isError: PropTypes.bool,
    errorTitle: PropTypes.string,
    errorDetail: PropTypes.string,
    showViewToggle: PropTypes.bool,
    viewToggleKey: PropTypes.string,
    extraFilters: PropTypes.any,
    showSearch: PropTypes.bool,
    searchValue: PropTypes.string,
    showPagination: PropTypes.bool,
    onSearchChanged: PropTypes.func,
    cardRender: PropTypes.func,
    listItemRender: PropTypes.func,
    onReload: PropTypes.func,
    onPageChanged: PropTypes.func,
    cols: PropTypes.any,
    spacing: PropTypes.any,
    verticalSpacing: PropTypes.any,
    controlsAlign: PropTypes.string
}

export default DataView;