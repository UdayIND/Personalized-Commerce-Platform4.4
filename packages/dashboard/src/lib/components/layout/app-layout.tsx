import { AppSidebar } from '@/vdb/components/layout/app-sidebar.js';
import { DevModeIndicator } from '@/vdb/components/layout/dev-mode-indicator.js';
import { GeneratedBreadcrumbs } from '@/vdb/components/layout/generated-breadcrumbs.js';
import { PrereleasePopup } from '@/vdb/components/layout/prerelease-popup.js';
import { Separator } from '@/vdb/components/ui/separator.js';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/vdb/components/ui/sidebar.js';
import { useUserSettings } from '@/vdb/hooks/use-user-settings.js';
import { Outlet } from '@tanstack/react-router';
import { Alerts } from '../shared/alerts.js';

export function AppLayout() {
    const { settings } = useUserSettings();
    return (
        <SidebarProvider>
            <AppSidebar />
            <SidebarInset>
                <div className="container mx-auto max-w-full px-6">
                    <header className="sticky top-0 z-50 backdrop-blur-md bg-background/80 border-b border-border/40 flex h-20 shrink-0 items-center gap-4 transition-all duration-200 ease-in-out group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-16 shadow-sm">
                        <div className="flex items-center justify-between gap-4 px-6 w-full">
                            <div className="flex items-center justify-start gap-4 flex-1">
                                <SidebarTrigger className="-ml-1 hover:bg-accent transition-colors rounded-lg p-2" />
                                <Separator orientation="vertical" className="mr-3 h-6 bg-border/60" />
                                <div className="flex items-center gap-3">
                                    <GeneratedBreadcrumbs />
                                </div>
                            </div>
                            <div className="flex items-center justify-end gap-4 flex-shrink-0">
                                <Alerts />
                                {settings.devMode && <DevModeIndicator />}
                            </div>
                        </div>
                    </header>
                    <main className="py-8 px-2">
                        <Outlet />
                    </main>
                </div>
            </SidebarInset>
            <PrereleasePopup />
        </SidebarProvider>
    );
}
