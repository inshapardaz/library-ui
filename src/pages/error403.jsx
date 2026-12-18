import { useTranslation } from 'react-i18next';

// Local imports
import { IconNames } from '@/components/icon';
import ErrorPage from '@/components/errorPage';
//--------------------------------

const Erro403Page = () => {
    const { t } = useTranslation();
    return (
        <ErrorPage
            code="403"
            icon={IconNames.Private}
            title={t('403.title')}
            description={t('403.description')}
            actionLabel={t('403.action')} />
    );
}

export default Erro403Page;
