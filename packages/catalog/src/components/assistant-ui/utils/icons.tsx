"use client"

// assistant-ui's icons, drawn from the bundle's set (foundry-d16). The assistant-ui items import their icons from
// lucide-react by name (`CheckIcon`, `XIcon`, …); in the catalog each of those names is the catalog Icon with the
// same meaning (GLYPHS in ../../icon, checked on api.iconify.design for lucide, tabler and ph), so a theme's icon
// set (U7, `icons.library`) reaches every assistant-ui item and no item imports lucide-react. Same call shape as
// Lucide's components: className, size, aria-*, style; `strokeWidth` and `absoluteStrokeWidth` are Lucide's own and
// are ignored. Each is marked functional (it stays when the bundle's library is `none`); a call site whose icon
// sits beside words that say the same passes `data-foundry-icon="decorative"`. Memoised: Base UI popups re-measure
// on every DOM change inside them, and an icon that re-renders makes one (foundry-77j's toast).
import { memo, type ComponentProps } from "react"

import { Icon, type IconGlyph } from "@foundry/catalog/components/icon"

export type IconComponentProps = Omit<ComponentProps<typeof Icon>, "name"> & {
  strokeWidth?: number | string
  absoluteStrokeWidth?: boolean
}
export type IconComponent = (props: IconComponentProps) => React.ReactNode

function make(name: IconGlyph, displayName: string): IconComponent {
  const Glyph = memo(function Glyph({ strokeWidth: _w, absoluteStrokeWidth: _a, ...props }: IconComponentProps) {
    return <Icon name={name} data-foundry-icon="functional" {...props} />
  })
  Glyph.displayName = displayName
  return Glyph as unknown as IconComponent
}

export const AlertCircleIcon = make("circle-alert", "AlertCircleIcon")
export const AlertTriangleIcon = make("triangle-alert", "AlertTriangleIcon")
export const ArchiveIcon = make("archive", "ArchiveIcon")
export const ArrowDownIcon = make("arrow-down", "ArrowDownIcon")
export const ArrowRightIcon = make("arrow-right", "ArrowRightIcon")
export const ArrowUpIcon = make("arrow-up", "ArrowUpIcon")
export const ArrowUpRightIcon = make("arrow-up-right", "ArrowUpRightIcon")
export const AudioLinesIcon = make("audio-lines", "AudioLinesIcon")
export const Ban = make("ban", "Ban")
export const BookmarkIcon = make("bookmark", "BookmarkIcon")
export const BotIcon = make("bot", "BotIcon")
export const BracesIcon = make("braces", "BracesIcon")
export const BrainIcon = make("brain", "BrainIcon")
export const CheckIcon = make("check", "CheckIcon")
export const ChevronDownIcon = make("chevron-down", "ChevronDownIcon")
export const ChevronLeftIcon = make("chevron-left", "ChevronLeftIcon")
export const ChevronRightIcon = make("chevron-right", "ChevronRightIcon")
export const ChevronUpIcon = make("chevron-up", "ChevronUpIcon")
export const CircleAlertIcon = make("circle-alert", "CircleAlertIcon")
export const CircleMinusIcon = make("circle-minus", "CircleMinusIcon")
export const CircleSlashIcon = make("circle-slash", "CircleSlashIcon")
export const ClockIcon = make("clock", "ClockIcon")
export const CloudOffIcon = make("cloud-off", "CloudOffIcon")
export const CopyIcon = make("copy", "CopyIcon")
export const DatabaseIcon = make("database", "DatabaseIcon")
export const DownloadIcon = make("download", "DownloadIcon")
export const EllipsisIcon = make("more", "EllipsisIcon")
export const ExternalLinkIcon = make("external-link", "ExternalLinkIcon")
export const FileArchiveIcon = make("file-archive", "FileArchiveIcon")
export const FileIcon = make("file", "FileIcon")
export const FileImageIcon = make("file-image", "FileImageIcon")
export const FileText = make("file-text", "FileText")
export const FileTextIcon = make("file-text", "FileTextIcon")
export const FolderIcon = make("folder", "FolderIcon")
export const HistoryIcon = make("history", "HistoryIcon")
export const ImageIcon = make("image", "ImageIcon")
export const ImageOffIcon = make("image-off", "ImageOffIcon")
export const KeyRoundIcon = make("key", "KeyRoundIcon")
export const LinkIcon = make("link", "LinkIcon")
export const Loader2Icon = make("spinner", "Loader2Icon")
export const LoaderIcon = make("throbber", "LoaderIcon")
export const Maximize2 = make("maximize-2", "Maximize2")
export const MaximizeIcon = make("maximize", "MaximizeIcon")
export const MessageCircleIcon = make("message-circle", "MessageCircleIcon")
export const MicIcon = make("mic", "MicIcon")
export const MicOffIcon = make("mic-off", "MicOffIcon")
export const Minus = make("minus", "Minus")
export const MinusIcon = make("minus", "MinusIcon")
export const MoreHorizontalIcon = make("more", "MoreHorizontalIcon")
export const MousePointer2Icon = make("pointer", "MousePointer2Icon")
export const MusicIcon = make("music", "MusicIcon")
export const PaperclipIcon = make("paperclip", "PaperclipIcon")
export const PauseIcon = make("pause", "PauseIcon")
export const PencilIcon = make("pencil", "PencilIcon")
export const PencilLineIcon = make("pencil-line", "PencilLineIcon")
export const PhoneIcon = make("phone", "PhoneIcon")
export const PhoneOffIcon = make("phone-off", "PhoneOffIcon")
export const PinIcon = make("pin", "PinIcon")
export const PlayIcon = make("play", "PlayIcon")
export const PlugIcon = make("plug", "PlugIcon")
export const PlugZapIcon = make("plug-zap", "PlugZapIcon")
export const Plus = make("plus", "Plus")
export const PlusIcon = make("plus", "PlusIcon")
export const QuoteIcon = make("quote", "QuoteIcon")
export const RefreshCwIcon = make("refresh", "RefreshCwIcon")
export const RotateCcw = make("rotate-ccw", "RotateCcw")
export const RotateCcwIcon = make("rotate-ccw", "RotateCcwIcon")
export const RotateCwIcon = make("rotate-cw", "RotateCwIcon")
export const SearchIcon = make("search", "SearchIcon")
export const ServerIcon = make("server", "ServerIcon")
export const ShieldAlertIcon = make("shield-alert", "ShieldAlertIcon")
export const ShieldIcon = make("shield", "ShieldIcon")
export const SparklesIcon = make("sparkles", "SparklesIcon")
export const SquareIcon = make("square", "SquareIcon")
export const ThumbsDownIcon = make("thumbs-down", "ThumbsDownIcon")
export const ThumbsUpIcon = make("thumbs-up", "ThumbsUpIcon")
export const Trash2Icon = make("trash", "Trash2Icon")
export const TrashIcon = make("trash", "TrashIcon")
export const UserIcon = make("user", "UserIcon")
export const VideoIcon = make("video", "VideoIcon")
export const Volume2Icon = make("volume", "Volume2Icon")
export const WrenchIcon = make("wrench", "WrenchIcon")
export const X = make("x", "X")
export const XCircleIcon = make("circle-x", "XCircleIcon")
export const XIcon = make("x", "XIcon")
