import type { ReactNode } from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

const Layout = ({ children, sidebar }: { children: ReactNode, sidebar: ReactNode; }) => {
    return (
        <SidebarProvider className="h-svh min-h-0">
            {sidebar}
            <SidebarInset className="h-svh min-h-0 overflow-hidden">
                {children}
            </SidebarInset>
        </SidebarProvider>
    );
};

export default Layout;