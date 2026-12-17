import { ButtonGroup, ButtonGroupSeparator } from "@/components/ui/button-group";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { CopyIcon, DotsThreeIcon } from "@phosphor-icons/react";
import React from "react";
import { useIsMobile } from "@/hooks/use-mobile";

interface SaveTranscriptActionsProps {
    onCopyTranscript: () => void;
    onSaveMarkdown: () => void;
    onSaveTxt: () => void;
    onSaveJson: () => void;
    sessionState: string;
};

const SaveTranscriptActions = ({
    onCopyTranscript,
    onSaveMarkdown,
    onSaveTxt,
    onSaveJson,
    sessionState
}: SaveTranscriptActionsProps) => {
    const isMobile = useIsMobile();
    const dropdownItems = [
        { label: 'Save as .md', onClick: onSaveMarkdown },
        { label: 'Save as .txt', onClick: onSaveTxt },
        { label: 'Save as .json', onClick: onSaveJson }
    ];

    return (
        <ButtonGroup className={sessionState === 'ready' ? 'cursor-not-allowed' : ''}>
            <Button
                disabled={sessionState === 'ready'}
                variant='secondary'
                onClick={() => onCopyTranscript()}
                className='cursor-pointer'
                aria-label={isMobile ? "Copy transcript" : ''}>
                {isMobile ? <CopyIcon /> : "Copy transcript"}
            </Button>
            <ButtonGroupSeparator />
            <DropdownMenu closeParentOnEsc>
                <DropdownMenuTrigger render={
                    <Button
                        disabled={sessionState === 'ready'}
                        variant='secondary'
                        size='icon'
                        className='cursor-pointer'>
                        <DotsThreeIcon />
                    </Button>
                } />
                <DropdownMenuContent>
                    <DropdownMenuGroup>
                        {dropdownItems.map((item, index) => (
                            <React.Fragment key={item.label}>
                                <DropdownMenuItem
                                    className='cursor-pointer'
                                    onClick={() => item.onClick()}>
                                    {item.label}
                                </DropdownMenuItem>
                                {index < dropdownItems.length - 1 && <DropdownMenuSeparator />}
                            </React.Fragment>
                        ))}
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        </ButtonGroup>
    );
};

export default SaveTranscriptActions;