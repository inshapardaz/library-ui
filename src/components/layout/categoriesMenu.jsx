import PropTypes from 'prop-types';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

// Ui Library Imports
import { Anchor, Badge, Group, Popover, SimpleGrid, Space, Text, UnstyledButton } from '@mantine/core';

// Local Imports
import classes from './appHeader.module.css';
import { useGetCategoriesQuery } from '@/store/slices/categories.api';
import { IconCategory, IconChevronDown } from '@/components/icon';
//----------------------------------------------

// A header nav entry (Books/Writings/Poetry/Periodicals) that opens its categories (with counts)
// and an "All <type>" link, as in the design. Highlighted while that content type's listing is
// open. When there are no categories to show, it's just a plain link to the type's listing.
const CategoriesMenu = ({ libraryId, target, title, allLabel, countFunc }) => {
    const { pathname } = useLocation();
    const [opened, setOpened] = useState(false);
    const { data: categories } = useGetCategoriesQuery({ libraryId }, { skip: !libraryId });
    const items = (categories?.data ?? []).filter((category) => countFunc(category) > 0);
    const base = `/libraries/${libraryId}/${target}`;

    if (items.length === 0) {
        return (
            <UnstyledButton
                component={Link}
                to={base}
                className={classes.link}
                aria-current={pathname.startsWith(base) ? 'page' : undefined}
            >
                {title}
            </UnstyledButton>
        );
    }

    return (
        <Popover opened={opened} onChange={setOpened} position="bottom-start" radius="md" shadow="md" withinPortal width={480}>
            <Popover.Target>
                <UnstyledButton
                    className={classes.link}
                    aria-current={pathname.startsWith(base) ? 'page' : undefined}
                    aria-expanded={opened}
                    onClick={() => setOpened((o) => !o)}
                >
                    {title}
                    <Space w={4} />
                    <IconChevronDown height={14} />
                </UnstyledButton>
            </Popover.Target>
            <Popover.Dropdown onClick={() => setOpened(false)}>
                <Group justify="space-between" mb="sm">
                    <Text fw={600}>{title}</Text>
                    <Anchor component={Link} to={base} size="sm" onClick={() => setOpened(false)}>
                        {allLabel}
                    </Anchor>
                </Group>
                <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="xs">
                    {items.map((category) => (
                        <UnstyledButton
                            key={category.id}
                            component={Link}
                            to={`${base}?category=${category.id}`}
                            className={classes.categoryItem}
                            onClick={() => setOpened(false)}
                        >
                            <Group gap="xs" wrap="nowrap" style={{ overflow: 'hidden' }}>
                                <IconCategory height={16} />
                                <Text size="sm" fw={500} truncate>
                                    {category.name}
                                </Text>
                            </Group>
                            <Badge size="sm" color="accent" circle className={classes.categoryItemIcon}>
                                {countFunc(category)}
                            </Badge>
                        </UnstyledButton>
                    ))}
                </SimpleGrid>
            </Popover.Dropdown>
        </Popover>
    );
};

CategoriesMenu.propTypes = {
    libraryId: PropTypes.string,
    target: PropTypes.string,
    title: PropTypes.node,
    allLabel: PropTypes.string,
    countFunc: PropTypes.func,
};

export default CategoriesMenu;
