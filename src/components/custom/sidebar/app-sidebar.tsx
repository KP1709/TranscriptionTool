import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

import { Sidebar, SidebarContent, SidebarHeader } from "@/components/ui/sidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";

import LoggerConsole from "@/components/custom/TabScreens/logger";
import Settings from "@/components/custom/TabScreens/settings";
import Speaker from "@/components/custom/TabScreens/speaker";

import type { AudioSource, TranscriptSegment, TranscriptSettingsType, SessionState } from "@/types";
import { useIsMobile } from "@/hooks/use-mobile";
import { MoonIcon, SunIcon } from "@phosphor-icons/react";

const THEME_STORAGE_KEY = "transcription-tool-theme";

interface AppSidebarProps {
    noSpeakers: number;
    speechSegments: TranscriptSegment[];
    speakerLabels: Record<string, string>;
    setSpeakerLabels: Dispatch<SetStateAction<Record<string, string>>>;
    audioSource: AudioSource;
    setAudioSource: (source: AudioSource) => void;
    settings: TranscriptSettingsType;
    setSettings: (value: SetStateAction<TranscriptSettingsType>) => void;
    sessionState: SessionState;
}

const AppSidebar = ({
    noSpeakers,
    speechSegments,
    speakerLabels,
    setSpeakerLabels,
    audioSource,
    setAudioSource,
    settings,
    setSettings,
    sessionState,
}: AppSidebarProps) => {
    const isMobile = useIsMobile();
    const [isDarkMode, setIsDarkMode] = useState(() => {
        const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
        if (savedTheme === "dark") return true;
        if (savedTheme === "light") return false;

        return window.matchMedia("(prefers-color-scheme: dark)").matches;
    });

    useEffect(() => {
        document.documentElement.classList.toggle("dark", isDarkMode);
        localStorage.setItem(THEME_STORAGE_KEY, isDarkMode ? "dark" : "light");
    }, [isDarkMode]);

    return (
        <Sidebar side="left" collapsible="offcanvas" >
            <SidebarHeader className="flex flex-row items-center justify-between">
                <h2 className="text-md font-semibold">Transcription tools</h2>
                <div className="flex items-center gap-1">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
                        aria-pressed={isDarkMode}
                        onClick={() => setIsDarkMode((darkMode) => !darkMode)}
                    >
                        {isDarkMode ? <SunIcon /> : <MoonIcon />}
                    </Button>
                    {isMobile && <SidebarTrigger />}
                </div>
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
                                speechSegments={speechSegments}
                                speakerLabels={speakerLabels}
                                setSpeakerLabels={setSpeakerLabels}
                            />
                        </TabsContent>

                        <TabsContent value="logging" className="min-h-0 flex-1">
                            <LoggerConsole />
                        </TabsContent>

                        <TabsContent value="settings" className="min-h-0 flex-1">
                            <Settings
                                audioSource={audioSource}
                                setAudioSource={setAudioSource}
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
