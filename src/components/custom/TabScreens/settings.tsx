import FieldCheckbox from "@/components/custom/forms/FieldCheckbox";
import FieldMultiSelectCombobox from "@/components/custom/forms/FieldMultiSelectCombobox";
import FieldSelect from "@/components/custom/forms/FieldSelect";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { SpinButton } from "@/components/ui/spin-button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    Popover,
    PopoverContent,
    PopoverDescription,
    PopoverTrigger,
} from "@/components/ui/popover";
import type { AudioEvent, AudioSource, TranscriptSettingsType, SessionState } from "@/types";
import { InfoIcon, WarningIcon } from "@phosphor-icons/react";

interface SettingsProps {
    audioSource: AudioSource;
    setAudioSource: (source: AudioSource) => void;
    settings: TranscriptSettingsType;
    setSettings: (value: React.SetStateAction<TranscriptSettingsType>) => void;
    sessionState: SessionState;
}

const audioSources = [
    { label: 'Microphone', value: 'microphone' },
    { label: 'Browser tab audio', value: 'tab' },
];

const models = [
    { label: 'Standard', value: 'standard' },
    { label: 'Enhanced', value: 'enhanced' },
];

const outputLocales = [
    { label: 'British English', value: 'en-GB' },
    { label: 'American English', value: 'en-US' },
];

const domains = [
    { label: 'General', value: 'general' },
    { label: 'Medical', value: 'medical' },
    { label: 'Finance', value: 'finance' }
];

const audioEvents: AudioEvent[] = ['applause', 'music', 'laughter'];

const SettingInfo = ({ label, children }: { label: string; children: React.ReactNode; }) => (
    <Popover>
        <PopoverTrigger
            type="button"
            aria-label={`More information about ${label}`}
            className="inline-flex size-5 shrink-0 items-center justify-center rounded text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2"
        >
            <InfoIcon size={14} aria-hidden="true" />
        </PopoverTrigger>
        <PopoverContent side="top" className="gap-2">
            <PopoverDescription>{children}</PopoverDescription>
        </PopoverContent>
    </Popover>
);

const Settings = ({ audioSource, setAudioSource, settings, setSettings, sessionState }: SettingsProps) => {
    const updateSetting = <K extends keyof TranscriptSettingsType>
        (field: K, value: TranscriptSettingsType[K]) => {
        setSettings((prev) => ({ ...prev, [field]: value }));
    };

    const handleModelChange = (value: string) =>
        updateSetting('model', value as TranscriptSettingsType['model']);

    const handleOutputLocaleChange = (value: string) => {
        updateSetting('outputLocale', value as TranscriptSettingsType['outputLocale']);
    };

    const handleDomainChange = (value: string) =>
        updateSetting('domain', value as TranscriptSettingsType['domain']);

    const handleAudioSourceChange = (value: string) => {
        if (value === 'microphone' || value === 'tab') {
            setAudioSource(value);
        }
    };

    const handleFilterWordsChange = (checked: boolean | "indeterminate") =>
        updateSetting('isFilterWordsRemoved', checked === true);


    const handlePartialTranscriptChange = (checked: boolean | "indeterminate") =>
        updateSetting('isPartialTranscriptShown', checked === true);


    const handleCurseWordChange = (checked: boolean | "indeterminate") =>
        updateSetting('hideCurseWords', checked === true);

    return (
        <form className="flex h-full min-h-0 flex-col">
            <Alert className="mb-4 shrink-0" variant="default">
                <InfoIcon />
                <AlertTitle>Modifying settings</AlertTitle>
                <AlertDescription>
                    Once session has started, settings cannot be modified.
                </AlertDescription>
            </Alert>
            <ScrollArea className="min-h-0 flex-1 pr-3">
                <FieldGroup>
                    {typeof navigator.mediaDevices.getDisplayMedia === "function" &&
                        <FieldSelect
                            id='audio-source'
                            label='Audio source'
                            items={audioSources}
                            value={audioSource}
                            onValueChange={handleAudioSourceChange}
                            disabled={sessionState !== 'ready'}
                        />}
                    <FieldSet disabled={sessionState !== 'ready'}>
                        <FieldGroup>
                            <span className='flex flex-col gap-5'>
                                <FieldSelect
                                    id='model'
                                    label='Model'
                                    labelInfo={
                                        <SettingInfo label="Model">
                                            <span className="block"><strong>Standard:</strong> Possible lower accuracy with higher focus on throughput.</span>
                                            <span className="mt-2 block"><strong>Enhanced:</strong> High accuracy on single-language audio e.g medical, finance</span>
                                        </SettingInfo>
                                    }
                                    items={models}
                                    value={settings.model}
                                    onValueChange={handleModelChange}
                                />
                                <FieldSelect
                                    id='output-locale'
                                    label='Transcript language'
                                    items={outputLocales}
                                    value={settings.outputLocale}
                                    onValueChange={handleOutputLocaleChange}
                                />
                                <FieldSelect
                                    key={2}
                                    id='domain'
                                    label='Domain'
                                    items={domains.map((domain) => ({
                                        ...domain,
                                        disabled: settings.model === 'standard' && domain.value === 'medical',
                                    }))}
                                    value={settings.domain}
                                    onValueChange={handleDomainChange}
                                />
                                {settings.model === 'standard' && settings.domain === 'medical' && (
                                    <p className="flex items-start gap-2 text-sm text-(--color-destructive)">
                                        <WarningIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                                        <span>Medical cannot be selected with the Standard model</span>
                                    </p>
                                )}
                            </span>
                            <span className='flex flex-col gap-5'>
                                <FieldMultiSelectCombobox
                                    id="audio-events"
                                    label="Audio events"
                                    options={audioEvents}
                                    value={settings.audioEvents}
                                    onValueChange={(value) => updateSetting('audioEvents', value)}
                                    disabled={sessionState !== 'ready'}
                                />
                                {settings.audioEvents.includes('music') && (
                                    <p className="flex items-start gap-2 text-sm text-(--color-destructive)">
                                        <WarningIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                                        <span>Realtime audio events can be overly sensitive to music</span>
                                    </p>
                                )}
                                <FieldCheckbox
                                    id="filler"
                                    label="Remove filler words"
                                    checked={settings.isFilterWordsRemoved}
                                    name="filler"
                                    defaultChecked={false}
                                    onCheckedChange={handleFilterWordsChange}
                                    disabled={sessionState !== 'ready'}
                                    checkboxClassName="w-6 h-6"
                                />

                                <FieldCheckbox
                                    id="partials"
                                    label="See partial transcript"
                                    checked={settings.isPartialTranscriptShown}
                                    name="partials"
                                    defaultChecked={true}
                                    onCheckedChange={handlePartialTranscriptChange}
                                    disabled={sessionState !== 'ready'}
                                    checkboxClassName="w-6 h-6"

                                />

                                <FieldCheckbox
                                    id="curse"
                                    label="Hide curse words"
                                    checked={settings.hideCurseWords}
                                    name="curse"
                                    defaultChecked={false}
                                    onCheckedChange={handleCurseWordChange}
                                    disabled={sessionState !== 'ready'}
                                    checkboxClassName="w-6 h-6"

                                />
                            </span>
                            <span className='flex flex-col gap-5'>
                                <SpinButton
                                    value={settings.noSpeakers}
                                    onChange={(noSpeakers) => updateSetting('noSpeakers', noSpeakers)}
                                    min={2}
                                    max={10}
                                    step={1}
                                    label='Number of speakers'
                                />

                                <SpinButton
                                    value={settings.speakerSensitivity}
                                    onChange={(speakerSensitivity) => updateSetting('speakerSensitivity', speakerSensitivity)}
                                    min={0.4}
                                    max={1.0}
                                    step={0.1}
                                    label='Sensitivity'
                                    labelInfo={
                                        <SettingInfo label="Sensitivity">
                                            Controls how readily it matches speech to already detected speaker rather than identifying a new speakers.
                                            Lower value make it more likely to recognise as an existing speaker.
                                        </SettingInfo>
                                    }
                                />

                                <SpinButton
                                    value={settings.maxDelay}
                                    onChange={(maxDelay) => updateSetting('maxDelay', maxDelay)}
                                    min={1.5}
                                    max={4}
                                    step={0.5}
                                    label='Delay'
                                    labelInfo={
                                        <SettingInfo label="Delay">
                                            Delay in seconds between end of spoken word and
                                            returning the final transcript result
                                        </SettingInfo>
                                    }
                                />

                            </span>
                        </FieldGroup>
                    </FieldSet>
                </FieldGroup>
            </ScrollArea>
        </form>
    );
};

export default Settings;