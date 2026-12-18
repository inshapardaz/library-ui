import PropTypes from 'prop-types';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { Avatar, Group, Menu, UnstyledButton } from '@mantine/core';

// Local Imports
import { IconChevronDown } from '@/components/icon';
import { languages, selectedLanguage, setLocale } from '@/store/slices/uiSlice';
import classes from './languageToggle.module.css';
//----------------------------------------------

const LanguageAvatar = ({ language, color = 'grey' }) => (
    <Avatar radius="sm" size="sm" color={color}>{language ? language.key : '-'}</Avatar>
);

LanguageAvatar.propTypes = {
    language: PropTypes.object,
    color: PropTypes.string,
};

// Dropdown control for picking the UI language - same shape as ui.mantine.dev's "Language
// picker" (https://ui.mantine.dev/component/language-picker/): a bordered button showing the
// current choice that opens a menu of the rest, adapted to this app's languages (key/name, no
// flag images) and the theme's own border/background colours instead of Mantine's hardcoded ones.
const LanguageToggle = () => {
    const dispatch = useDispatch();
    const lang = useSelector(selectedLanguage);
    const { i18n, t } = useTranslation();
    const [opened, setOpened] = useState(false);

    const onLanguageSelected = (val) => {
        i18n.changeLanguage(val);
        dispatch(setLocale(val));
    };

    return (
        <Menu onOpen={() => setOpened(true)} onClose={() => setOpened(false)} radius="md" width="target" withinPortal>
            <Menu.Target>
                <UnstyledButton className={classes.control} data-expanded={opened || undefined} aria-label={t('appearance.language')}>
                    <Group gap="xs" wrap="nowrap">
                        <LanguageAvatar language={lang} />
                        <span className={classes.label}>{lang?.name}</span>
                    </Group>
                    <IconChevronDown height={16} className={classes.icon} />
                </UnstyledButton>
            </Menu.Target>

            <Menu.Dropdown>
                {Object.values(languages).map((item) => (
                    <Menu.Item
                        key={item.key}
                        onClick={() => onLanguageSelected(item.key)}
                        leftSection={<LanguageAvatar language={item} />}
                    >
                        {item.name}
                    </Menu.Item>
                ))}
            </Menu.Dropdown>
        </Menu>
    );
};

export default LanguageToggle;
