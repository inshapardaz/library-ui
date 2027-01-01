// 3rd party libraries
import { AppShell, rem } from '@mantine/core';

// Local imports
import SiteHeader from "@/components/layout/siteHeader";
import { LibraryScope, LibraryOutlet } from './libraryScope';
// -----------------------------------------

// Immersive layout for the readers: header only, no footer and no bottom tab bar. Every page
// routed through this layout is a full-height qari reader with its own header bar directly
// below the site header, so AppShell.Main is padded by exactly the header's own height here
// (unlike layoutWithHeaderAndFooter, which adds spacing-md on top for ordinary page content)
// - any extra margin would otherwise show as a gap between the two headers.
const Shell = () => {
    return (
        <AppShell>
            <AppShell.Header>
                <SiteHeader />
            </AppShell.Header>
            <AppShell.Main pt={rem(64)}>
                <LibraryOutlet />
            </AppShell.Main>
        </AppShell>
    );
}

const LayoutWithHeader = () => (
    <LibraryScope>
        <Shell />
    </LibraryScope>
);

export default LayoutWithHeader;
