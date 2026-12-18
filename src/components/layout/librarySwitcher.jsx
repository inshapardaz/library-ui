import PropTypes from 'prop-types';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

// Ui Library imports
import {
    ActionIcon,
    Text,
    Button,
    UnstyledButton,
    Collapse,
    Card,
    Anchor,
    SimpleGrid,
    Divider,
    Popover,
    Group,
    Breadcrumbs,
}
    from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';

// Local Imports
import { useGetLibrariesQuery } from '@/store/slices/libraries.api'
import classes from './librarySwitcher.module.css';
import {
    IconRefreshAlert,
    IconLibrary,
    IconLibraryEditor,
    IconChevronDown
} from '@/components/icon';
import If from '@/components/if';
//------------------------------------

// The chevron beside the library name in the header: its own click target (split from the name,
// which is a plain link to the library's home) that opens the library switcher popover/popup.
const LibrarySwitcher = ({ library, onClick = () => { } }) => {
    const { t } = useTranslation();
    const [opened, setOpened] = useState(false);
    const [linksOpened, { toggle: toggleLinks }] = useDisclosure(false);
    const { data: libraries, isFetching, isError: errorLoadingLibraries, refetch: refetchLibraries } = useGetLibrariesQuery({})


    if (errorLoadingLibraries) {
        return <Button click={refetchLibraries}
            leftSection={<IconRefreshAlert style={{ color: 'var(--mantine-color-red-9)' }} />}
        />
    }

    const links = libraries ? libraries.data.map((item) => (
        <UnstyledButton key={item.id} className={classes.item} onClick={() => { setOpened(false); onClick(); }}
            component={Link} to={`/libraries/${item.id}`}>
            <IconLibrary height={16} />
            <Text size="sm" fw={500} truncate>
                {item.name}
            </Text>
        </UnstyledButton>
    )) : [];

    const items = [
        { title: t('header.libraries'), href: '/libraries' },
        { title: library?.name, href: '#' },
    ].map((item, index) => (
        <Link to={item.href} key={index} className={classes.title} onClick={() => setOpened(false)}>
            {item.title}
        </Link>
    ));

    return (
        <>
            <Popover width={600} position="bottom-start" radius="md" shadow="md" disabled={isFetching} withinPortal visibleFrom="sm"
                opened={opened} onChange={setOpened}>
                <Popover.Target>
                    <ActionIcon variant="subtle" size="md" aria-label={t('nav.switchLibrary')} onClick={() => setOpened((o) => !o)}>
                        <IconChevronDown
                            size={14}
                            style={{
                                transform: opened ? "rotate(180deg)" : "rotate(0)",
                                transitionDuration: "250ms"
                            }}
                        />
                    </ActionIcon>
                </Popover.Target>

                <Popover.Dropdown style={{ overflow: 'hidden' }}>
                    <Card radius="md" className={classes.card}>
                        <Group justify="space-between">
                            <Breadcrumbs visibleFrom="lg">{items}</Breadcrumbs>
                            <Anchor size="xs" component={Link} to={'/libraries'} c="dimmed" style={{ lineHeight: 1 }} onClick={() => setOpened(false)}>
                                {t('libraries.viewAll')}
                            </Anchor>
                        </Group>
                        <Divider my="sm" />
                        <SimpleGrid cols={2} mt="md">
                            {links}
                        </SimpleGrid>
                    </Card>
                    <If condition={library?.links?.update}>
                        <div className={classes.dropdownFooter}>
                            <Group justify="space-between">
                                <div>
                                    <Group>
                                        <IconLibraryEditor height="24px" />
                                        <Text fw={500} fz="sm">
                                            {t('header.libraryEditor')}
                                        </Text>
                                    </Group>
                                    <Text size="xs" c="dimmed">
                                        {t('library.edit')}
                                    </Text>
                                </div>
                                <Button variant="default"
                                    component={Link}
                                    onClick={() => setOpened(false)}
                                    to={library?.links?.update ? `https://editor.nawishta.co.uk/libraries/${library.id}` : "https://editor.nawishta.co.uk/"}>
                                    {t('header.libraryEditor')}
                                </Button>
                            </Group>
                        </div>
                    </If>
                </Popover.Dropdown>
            </Popover>
            <ActionIcon variant="subtle" size="md" onClick={toggleLinks} hiddenFrom="sm" aria-label={t('nav.switchLibrary')}>
                <IconChevronDown
                    size={14}
                    style={{ transform: linksOpened ? "rotate(180deg)" : "rotate(0)", transitionDuration: "250ms" }}
                />
            </ActionIcon>
            <Collapse expanded={linksOpened} hiddenFrom="sm">{links}</Collapse>
        </>);
}

LibrarySwitcher.propTypes = {
    library: PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string,
        links: PropTypes.shape({
            update: PropTypes.any,
        })
    }),
    onClick: PropTypes.func,
};

export default LibrarySwitcher;
