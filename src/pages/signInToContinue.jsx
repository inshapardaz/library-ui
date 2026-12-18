import { useTranslation } from 'react-i18next';

// Local imports
import { IconNames } from '@/components/icon';
import ErrorPage from '@/components/errorPage';
import { accountUrl } from '@/utils/returnUrl';
//--------------------------------

// Shown to signed-out visitors who reach a members-only (private) library. The API answers 403
// both to them and to signed-in non-members, so the caller picks this page or Error403Page
// based on the auth state.
const SignInToContinuePage = () => {
    const { t } = useTranslation();
    return (
        <ErrorPage
            icon={IconNames.Private}
            title={t('login.signInToContinue.title')}
            description={t('login.signInToContinue.description')}
            actionLabel={t('login.signInToContinue.action')}
            actionHref={accountUrl('/account/login')} />
    );
};

export default SignInToContinuePage;
