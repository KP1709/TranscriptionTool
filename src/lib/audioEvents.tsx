import type { AudioEvent } from "@/types";
import { HandsClappingIcon, MusicNotesIcon, SmileyIcon } from "@phosphor-icons/react";

const audioEventsIcon = (audioEvent: AudioEvent) => {
    switch (audioEvent) {
        case 'applause':
            return <HandsClappingIcon />;
        case 'music':
            return <MusicNotesIcon />;
        case 'laughter':
            return <SmileyIcon />;
        default:
            return '';
    }

};

export default audioEventsIcon;