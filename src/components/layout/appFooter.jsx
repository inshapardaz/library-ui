import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { Group, Text } from '@mantine/core';

// Local Imports
import Logo from '../logo';
import classes from './appFooter.module.css';
//----------------------------------------------

// A minimal sign-off bar - logo mark and copyright only. Language/theme preferences live in the
// header's settings drawer now, so the footer no longer needs to host those controls.
const AppFooter = () => {
    const { t } = useTranslation();
    return (
        <div className={classes.footer}>
            <Group justify="center" gap="xs" className={classes.inner}>
                <Logo />
                <Text size="xs">{t('footer.copyrights')}</Text>
            </Group>
        </div>
    );
}


export default AppFooter;
