import {
  ArrowLeft, ArrowRight, Bath, BedDouble, Building2, CalendarDays,
  Camera, Check, ChevronDown, ChevronLeft, ChevronRight, Copy, ExternalLink, Expand,
  Image, Info, KeyRound, MapPin, Menu, MessageCircle, Pencil, Plus,
  Ruler, Search, Share2, ShieldCheck, SlidersHorizontal, Star, Trash2, Video, X,
  type LucideIcon, type LucideProps,
} from "lucide-react";

// Shared adapter keeps all existing icon usages on Lucide's 1.75px line weight.
function icon(Icon: LucideIcon) {
  return function SiteIcon(props: LucideProps) {
    return <Icon strokeWidth={1.75} aria-hidden="true" {...props} />;
  };
}

export const WhatsAppIcon = icon(MessageCircle);
export const InstagramIcon = icon(Camera);
export const ArrowRightIcon = icon(ArrowRight);
export const ArrowLeftIcon = icon(ArrowLeft);
export const ArrowDownIcon = icon(ChevronDown);
export const ChevronLeftIcon = icon(ChevronLeft);
export const ChevronRightIcon = icon(ChevronRight);
export const CheckIcon = icon(Check);
export const PlusIcon = icon(Plus);
export const MenuIcon = icon(Menu);
export const CloseIcon = icon(X);
export const MapPinIcon = icon(MapPin);
export const SearchIcon = icon(Search);
export const SlidersIcon = icon(SlidersHorizontal);
export const AreaIcon = icon(Ruler);
export const BedIcon = icon(BedDouble);
export const BathIcon = icon(Bath);
export const CarIcon = icon(Building2);
export const ShareIcon = icon(Share2);
export const CalendarIcon = icon(CalendarDays);
export const VideoIcon = icon(Video);
export const ExpandIcon = icon(Expand);
export const ExternalIcon = icon(ExternalLink);
export const CopyIcon = icon(Copy);
export const LockIcon = icon(KeyRound);
export const EditIcon = icon(Pencil);
export const TrashIcon = icon(Trash2);
export const ImageIcon = icon(Image);
export const InfoIcon = icon(Info);
export const ShieldIcon = icon(ShieldCheck);

export function StarIcon({ filled = false, ...props }: LucideProps & { filled?: boolean }) {
  return <Star strokeWidth={1.75} fill={filled ? 'currentColor' : 'none'} aria-hidden="true" {...props} />;
}
