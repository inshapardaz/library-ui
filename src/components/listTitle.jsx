import PropTypes from 'prop-types';

// Ui Library imports
import { Grid, Title } from '@mantine/core';

// Local imports
import classes from './dataView.module.css';
//------------------------------------------------------

// Mirrors DataView's own controls row (same background/padding/Title styling as the
// sort-and-view-toggle row on pages like writings), for lists that render their own rows
// directly instead of going through DataView.
const ListTitle = ({ title }) => (
    <Grid gutter="xs" align="center" className={classes.controlsRow}>
        <Grid.Col span="auto">
            <Title order={3}>{title}</Title>
        </Grid.Col>
    </Grid>
);

ListTitle.propTypes = {
    title: PropTypes.string,
};

export default ListTitle;
