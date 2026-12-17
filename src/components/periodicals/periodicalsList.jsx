import PropTypes from 'prop-types';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from "react-i18next";

// Local imports
import { useGetPeriodicalsQuery } from "@/store/slices/periodicals.api";
import PeriodicalCard from './periodicalCard';
import PeriodicalListItem from './periodicalListItem';
import DataView from '@/components/dataView';
import { updateLinkToPeriodicalsPage } from '@/utils';
import SortMenu from '@/components/sortMenu';
import SortDirectionToggle from '@/components/sortDirectionToggle';
import { IconTitle, IconPages } from '@/components/icon';
//------------------------------

const PeriodicalsList = ({
    libraryId,
    query = null,
    category = null,
    sortBy = null,
    sortDirection = null,
    frequency = null,
    pageNumber,
    pageSize,
    showSearch = true,
    showTitle = true,
    searchMode = false,
}) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();

    const {
        refetch,
        data: periodicals,
        isError,
        isFetching,
    } = useGetPeriodicalsQuery({
        libraryId,
        query,
        category,
        frequency,
        sortBy,
        sortDirection,
        pageNumber,
        pageSize,
    }, {
        skip: searchMode && (query == null || query === ''),
    });

    let periodicalSortOptions = [{
        label: t('periodical.title.label'),
        value: 'title',
        icon: <IconTitle />
    }, {
        label: t('periodical.noOfIssues'),
        value: 'issueCount',
        icon: <IconPages />
    }];

    return <DataView
        title={showTitle ? t('periodicals.title') : null}
        emptyText={t('periodicals.empty.title')}
        dataSource={periodicals}
        isFetching={isFetching}
        isError={isError}
        errorTitle={t('periodicals.error.loading.title')}
        errorDetail={t('periodicals.error.loading.detail')}
        showViewToggle={true}
        defaultView="list"
        viewToggleKey='periodicals-list-view'
        cardRender={periodical => (<PeriodicalCard libraryId={libraryId} key={periodical.id} periodical={periodical} />)}
        listItemRender={periodical => (<PeriodicalListItem libraryId={libraryId} key={periodical.id} periodical={periodical} />)}
        onReload={refetch}
        onPageChanged={(index) => navigate(updateLinkToPeriodicalsPage(location, {
            pageNumber: index,
            pageSize: pageSize,
        }))}
        showSearch={showSearch && !searchMode}
        searchValue={query}
        onSearchChanged={search => navigate(updateLinkToPeriodicalsPage(location, {
            pageNumber: 1,
            query: search,
        }))}
        extraFilters={
            <>
                <SortMenu options={periodicalSortOptions} value={sortBy} onChange={value => navigate(updateLinkToPeriodicalsPage(location, {
                    pageNumber: 1,
                    sortBy: value,
                }))} />
                <SortDirectionToggle value={sortDirection} onChange={dir => navigate(updateLinkToPeriodicalsPage(location, {
                    pageNumber: 1,
                    sortDirection: dir,
                }))} />
            </>
        }
        cols={{ base: 1, xs: 2, sm: 3, md: 4, lg: 4, xl: 6 }}
    />;
}

PeriodicalsList.propTypes = {
    libraryId: PropTypes.string,
    query: PropTypes.string,
    category: PropTypes.string,
    sortBy: PropTypes.string,
    sortDirection: PropTypes.string,
    frequency: PropTypes.string,
    pageNumber: PropTypes.number,
    pageSize: PropTypes.number,
    showSearch: PropTypes.bool,
    showTitle: PropTypes.bool,
    searchMode: PropTypes.bool,
}

export default PeriodicalsList;
