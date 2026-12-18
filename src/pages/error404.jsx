import { useTranslation } from 'react-i18next';

// Local imports
import { IconNames } from '@/components/icon';
import ErrorPage from '@/components/errorPage';
//--------------------------------

const Erro404Page = () => {
    const { t } = useTranslation();
    return (
        <ErrorPage
            code="404"
            icon={IconNames.Search}
            title={t('404.title')}
            description={t('404.description')}
            actionLabel={t('404.action')} />
    );
}

export default Erro404Page;
