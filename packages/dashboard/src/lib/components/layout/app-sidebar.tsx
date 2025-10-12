import { NavMain } from '@/vdb/components/layout/nav-main.js';
import { NavUser } from '@/vdb/components/layout/nav-user.js';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarRail,
} from '@/vdb/components/ui/sidebar.js';
import { useDashboardExtensions } from '@/vdb/framework/extension-api/use-dashboard-extensions.js';
import { getNavMenuConfig } from '@/vdb/framework/nav-menu/nav-menu-extensions.js';
import * as React from 'react';
import { ChannelSwitcher } from './channel-switcher.js';

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const { extensionsLoaded } = useDashboardExtensions();
    const { sections } = getNavMenuConfig();

    return (
        extensionsLoaded && (
            <Sidebar collapsible="icon" {...props} className="border-r border-border/50 shadow-lg">
                <SidebarHeader className="px-4 py-6 border-b border-border/40">
                    <ChannelSwitcher />
                </SidebarHeader>
                <SidebarContent className="flex flex-col h-full overflow-y-auto px-3 py-4">
                    <NavMain items={sections} />
                </SidebarContent>
                <SidebarFooter className="border-t border-border/40 px-4 py-4">
                    <NavUser />
                </SidebarFooter>
                <SidebarRail />
            </Sidebar>
        )
    );
}
