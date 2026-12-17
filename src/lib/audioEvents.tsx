import type { AudioEvent } from "@/types";
import { HandsClappingIcon, MusicNotesIcon, SmileyIcon } from "@phosphor-icons/react";

interface AudioEventStyleType {
    borderClass: string;
    backgroundClass: string;
    icon: React.ReactElement;
}

const audioEventsIcon = (audioEvent: AudioEvent): AudioEventStyleType => {
    switch (audioEvent) {
        case 'applause':
            return {
                borderClass: 'border-orange-500',
                backgroundClass: 'bg-orange-300/20',
                icon: <HandsClappingIcon />
            };
        case 'music':
            return {
                borderClass: 'border-green-500',
                backgroundClass: 'bg-green-300/20',
                icon: <MusicNotesIcon />
            };
        case 'laughter':
            return {
                borderClass: 'border-violet-500',
                backgroundClass: 'bg-violet-300/20',
                icon: <SmileyIcon />
            };
        default:
            return { borderClass: '', backgroundClass: '', icon: <></> };
    }

};

export default audioEventsIcon;