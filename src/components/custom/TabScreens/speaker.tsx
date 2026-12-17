import { useEffect, useMemo, type Dispatch, type SetStateAction } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getDefaultSpeakerLabel } from "@/components/custom/speakerBadge";
import FieldInput from "@/components/custom/forms/FieldInput";
import type { TranscriptSegment } from "@/types";
import { InfoIcon } from "@phosphor-icons/react";

interface SpeakerProps {
    noSpeakers: number;
    speechSegments: TranscriptSegment[];
    setSpeakerLabels: Dispatch<SetStateAction<Record<string, string>>>;
    speakerLabels: Record<string, string>;
    isFinal?: boolean;
}

const Speaker = ({ noSpeakers, speechSegments, setSpeakerLabels, speakerLabels }: SpeakerProps) => {
    const speakerCodes = useMemo(() => {
        const codes = new Set<string>(['UU']);

        speechSegments.forEach((segment) => {
            if (segment.speaker) {
                codes.add(segment.speaker);
            }
        });

        for (let index = 1; index <= noSpeakers; index += 1) {
            codes.add(`S${index}`);
        }

        return Array.from(codes).sort((left, right) => {
            if (left === 'UU') return 1;
            if (right === 'UU') return -1;

            return Number(left.slice(1)) - Number(right.slice(1));
        });
    }, [noSpeakers, speechSegments]);

    useEffect(() => {
        setSpeakerLabels((prev) => {
            const nextLabels = { ...prev };
            let hasChanged = false;

            speakerCodes.forEach((speakerCode) => {
                if (!(speakerCode in nextLabels)) {
                    nextLabels[speakerCode] = getDefaultSpeakerLabel(speakerCode);
                    hasChanged = true;
                }
            });

            return hasChanged ? nextLabels : prev;
        });
    }, [setSpeakerLabels, speakerCodes]);

    const updateSpeakerLabel = (speakerCode: string, value: string) => {
        setSpeakerLabels((prev) => ({ ...prev, [speakerCode]: value }));
    };

    return (
        <div className="flex h-full min-h-0 flex-col    ">
            <Alert className="mb-2 shrink-0" variant="default">
                <InfoIcon />
                <AlertTitle>Updating speaker name</AlertTitle>
                <AlertDescription>
                    Speaker names can be updated during the session.
                </AlertDescription>
            </Alert>
            <ScrollArea className="min-h-0 flex-1 pr-3">
                {speakerCodes.map((speakerCode) => (
                    <FieldInput
                        key={speakerCode}
                        id={`speaker-${speakerCode}`}
                        name={speakerCode}
                        label={getDefaultSpeakerLabel(speakerCode)}
                        className="py-2"
                        value={speakerLabels[speakerCode] ?? ''}
                        onChange={(event) => updateSpeakerLabel(speakerCode, event.target.value)}
                    />
                ))}
            </ScrollArea>
        </div>
    );
};

export default Speaker;