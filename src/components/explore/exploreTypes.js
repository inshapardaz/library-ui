// Which content types get a sidebar in Explore: books, writings, poetry, periodicals and authors
// do; series is a plain listing.
export const hasExploreSidebar = (type) => ['books', 'writings', 'poetry', 'periodicals', 'authors'].includes(type);
