import type { Dispatch, SetStateAction } from "react";

import { Sidebar, SidebarContent, SidebarHeader } from "@/components/ui/sidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SidebarTrigger } from "@/components/ui/sidebar";

import LoggerConsole from "@/components/custom/TabScreens/logger";
import Settings from "@/components/custom/TabScreens/settings";
import Speaker from "@/components/custom/TabScreens/speaker";

import type { TranscriptSegment, TranscriptSettingsType, SessionState } from "@/types";
import { useIsMobile } from "@/hooks/use-mobile";

type AppSidebarProps = {
    noSpeakers: number;
    segments: TranscriptSegment[];
    speakerLabels: Record<string, string>;
    setSpeakerLabels: Dispatch<SetStateAction<Record<string, string>>>;
    settings: TranscriptSettingsType;
    setSettings: (value: SetStateAction<TranscriptSettingsType>) => void;
    sessionState: SessionState;
};

const AppSidebar = ({
    noSpeakers,
    segments,
    speakerLabels,
    setSpeakerLabels,
    settings,
    setSettings,
    sessionState,
}: AppSidebarProps) => {
    const isMobile = useIsMobile();

    return (
        <Sidebar side="left" collapsible="offcanvas" >
            <SidebarHeader className="flex flex-row items-center justify-between">
                <h2 className="text-md font-semibold">Transcription tools</h2>
                {isMobile && <SidebarTrigger />}
            </SidebarHeader>
            <SidebarContent className="gap-0 px-2">
                <Tabs defaultValue="settings" className="flex min-h-0 flex-1 flex-col">
                    <TabsList className="w-full shrink-0">
                        <TabsTrigger value="speaker">Speaker</TabsTrigger>
                        <TabsTrigger value="logging">Logging</TabsTrigger>
                        <TabsTrigger value="settings">Settings</TabsTrigger>
                    </TabsList>

                    <div className="flex min-h-0 flex-1 flex-col py-1">
                        <TabsContent value="speaker" className="min-h-0 flex-1">
                            <Speaker
                                noSpeakers={noSpeakers}
                                segments={segments}
                                speakerLabels={speakerLabels}
                                setSpeakerLabels={setSpeakerLabels}
                            />
                        </TabsContent>

                        <TabsContent value="logging" className="min-h-0 flex-1">
                            <LoggerConsole />
                        </TabsContent>

                        <TabsContent value="settings" className="min-h-0 flex-1 overflow-y-auto">
                            <Settings
                                settings={settings}
                                setSettings={setSettings}
                                sessionState={sessionState}
                            />
                        </TabsContent>
                    </div>
                </Tabs>
            </SidebarContent>
        </Sidebar>
    );
};

export default AppSidebar;
