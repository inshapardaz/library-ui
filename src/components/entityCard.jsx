import PropTypes from 'prop-types';
import { useState } from 'react';
import { Link } from 'react-router-dom';

// Ui Library Imports
import { Box, Card, Text, Tooltip } from '@mantine/core';

// Local Imports
import classes from './entityCard.module.css';
//---------------------------------------

// The design's card for an author, series, periodical or book: a tinted tile (the image, or an
// icon) over a caption with the name and a line of facts. `overlay` floats a control (e.g. a
// favorite button) over the tile's corner, outside the tile's own link so it stays clickable.
// `nameLines` caps the title to that many lines (ellipsis beyond); with `nameTooltip`, the full
// name shows on hover, for when one line isn't enough room to read it.
const EntityCard = ({ to, name, image, icon, aspect = '1', meta, width, overlay, nameLines = 2, nameTooltip = false }) => {
    const [imgError, setImgError] = useState(false);

    const title = (
        <Text component={Link} to={to} fw={600} fz="md" lineClamp={nameLines} display="block" c="inherit" td="none">
            {name}
        </Text>
    );

    return (
        <Card padding={0} shadow="xs" h="100%" w={width} className={classes.card} style={{ overflow: 'hidden' }}>
            <Box className={classes.tileWrap} style={{ aspectRatio: aspect }}>
                <Link to={to} className={classes.tile} aria-label={name}>
                    {image && !imgError
                        ? <img src={image} alt="" loading="lazy" onError={() => setImgError(true)} />
                        : icon}
                </Link>
                {overlay && <Box className={classes.overlay}>{overlay}</Box>}
            </Box>
            <Box p="md">
                {nameTooltip ? <Tooltip label={name} withArrow>{title}</Tooltip> : title}
                {meta}
            </Box>
        </Card>
    );
};

EntityCard.propTypes = {
    to: PropTypes.string.isRequired,
    name: PropTypes.string,
    image: PropTypes.string,
    icon: PropTypes.node,
    aspect: PropTypes.string,
    meta: PropTypes.node,
    width: PropTypes.number,
    overlay: PropTypes.node,
    nameLines: PropTypes.number,
    nameTooltip: PropTypes.bool,
};

export default EntityCard;
