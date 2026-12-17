// Ui Library Imports
import { Container, Group } from '@mantine/core';

// Local Imports
import Logo from '../logo';
import AppearanceMenu from './appearanceMenu';
import LanguageToggle from './languageToggle';

import classes from './appFooter.module.css';
//----------------------------------------------

const AppFooter = () => {
    return (
        <div className={classes.footer}>
            <Container className={classes.inner}>
                <Logo showName={true} />
                <Group gap="sm" className={classes.appearance}>
                    <LanguageToggle />
                    <AppearanceMenu />
                </Group>
            </Container>
        </div>
    );
}


export default AppFooter;
