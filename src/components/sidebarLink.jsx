import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

// Ui Library imports
import { NavLink, Text } from '@mantine/core';
//------------------------------

// A single filter/navigation row inside a bordered sidebar card - the whole row acts as a
// button (not just a checkbox), with a visible background for both hover and the active/selected
// state. See the sidebar's own CSS module for the hover/active colours, since Mantine's `styles`
// prop can't express pseudo-selectors.
const SidebarLink = ({ icon, label, count, active, to, onClick }) => (
    <NavLink
        component={to ? Link : undefined}
        to={to}
        onClick={onClick}
        active={active}
        label={label}
        leftSection={icon}
        rightSection={count != null ? <Text size="xs" c="dimmed">{count}</Text> : null}
        variant="subtle"
        style={{ borderRadius: 'var(--mantine-radius-sm)' }}
    />
);

SidebarLink.propTypes = {
    icon: PropTypes.node,
    label: PropTypes.node,
    count: PropTypes.number,
    active: PropTypes.bool,
    to: PropTypes.string,
    onClick: PropTypes.func,
};

export default SidebarLink;
