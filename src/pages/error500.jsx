import { useTranslation } from 'react-i18next';

// Local imports
import { IconNames } from '@/components/icon';
import ErrorPage from '@/components/errorPage';
//--------------------------------

const Erro500Page = () => {
    const { t } = useTranslation();
    return (
        <ErrorPage
            code="500"
            icon={IconNames.Alert}
            title={t('500.title')}
            description={t('500.description')}
            actionLabel={t('500.action')} />
    );
}

export default Erro500Page;
