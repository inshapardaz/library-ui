import PropTypes from 'prop-types';
import classes from './pageContent.module.css';
//-------------------------------------

// Centers a page's body to the same max-width as the book page (Container size="lg"), while
// letting whatever is rendered above it (typically PageHeader) stay full width.
const PageContent = ({ children }) => (
    <div className={classes.root}>{children}</div>
);

PageContent.propTypes = {
    children: PropTypes.node,
};

export default PageContent;
