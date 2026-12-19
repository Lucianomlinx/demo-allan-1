import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bath,
  BedDouble,
  Briefcase,
  Building2,
  Calendar,
  Car,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Image as LucideImage,
  Info,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Maximize2,
  Menu,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Ruler,
  Search,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Trash2,
  TrendingUp,
  Upload,
  Video,
  X,
} from "lucide-react";

type IconProps = {
  className?: string;
};

const STROKE = 1.75;

/** Ícones do núcleo e do painel — exclusivamente lucide-react, traço 1.75. */
export function WhatsAppIcon({ className }: IconProps) {
  return <MessageCircle strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function MessageIcon({ className }: IconProps) {
  return <MessageCircle strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function PhoneIcon({ className }: IconProps) {
  return <Phone strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function MailIcon({ className }: IconProps) {
  return <Mail strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function InstagramIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={STROKE}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function MapPinIcon({ className }: IconProps) {
  return <MapPin strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function BedIcon({ className }: IconProps) {
  return <BedDouble strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function BathIcon({ className }: IconProps) {
  return <Bath strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function AreaIcon({ className }: IconProps) {
  return <Ruler strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function BuildingIcon({ className }: IconProps) {
  return <Building2 strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function BriefcaseIcon({ className }: IconProps) {
  return <Briefcase strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function TrendingUpIcon({ className }: IconProps) {
  return <TrendingUp strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function KeyRoundIcon({ className }: IconProps) {
  return <KeyRound strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function ShieldCheckIcon({ className }: IconProps) {
  return <ShieldCheck strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function AwardIcon({ className }: IconProps) {
  return <Award strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function ArrowRightIcon({ className }: IconProps) {
  return <ArrowRight strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function ArrowLeftIcon({ className }: IconProps) {
  return <ArrowLeft strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function ArrowDownIcon({ className }: IconProps) {
  return <ChevronDown strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function ChevronLeftIcon({ className }: IconProps) {
  return <ChevronLeft strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function ChevronRightIcon({ className }: IconProps) {
  return <ChevronRight strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function MenuIcon({ className }: IconProps) {
  return <Menu strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function CloseIcon({ className }: IconProps) {
  return <X strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function CheckIcon({ className }: IconProps) {
  return <Check strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function PlusIcon({ className }: IconProps) {
  return <Plus strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function SearchIcon({ className }: IconProps) {
  return <Search strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function SlidersIcon({ className }: IconProps) {
  return <SlidersHorizontal strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function CarIcon({ className }: IconProps) {
  return <Car strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function ShareIcon({ className }: IconProps) {
  return <Share2 strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function CalendarIcon({ className }: IconProps) {
  return <Calendar strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function VideoIcon({ className }: IconProps) {
  return <Video strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function ExpandIcon({ className }: IconProps) {
  return <Maximize2 strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function ExternalIcon({ className }: IconProps) {
  return <ExternalLink strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function LockIcon({ className }: IconProps) {
  return <Lock strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function EditIcon({ className }: IconProps) {
  return <Pencil strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function TrashIcon({ className }: IconProps) {
  return <Trash2 strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function ImageIcon({ className }: IconProps) {
  return <LucideImage strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function InfoIcon({ className }: IconProps) {
  return <Info strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function StarIcon({ className, filled = false }: IconProps & { filled?: boolean }) {
  return (
    <Star
      strokeWidth={STROKE}
      fill={filled ? "currentColor" : "none"}
      aria-hidden="true"
      className={className}
    />
  );
}

export function CopyIcon({ className }: IconProps) {
  return <Copy strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function FileTextIcon({ className }: IconProps) {
  return <FileText strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function DownloadIcon({ className }: IconProps) {
  return <Download strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function UploadIcon({ className }: IconProps) {
  return <Upload strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function EyeIcon({ className }: IconProps) {
  return <Eye strokeWidth={STROKE} aria-hidden="true" className={className} />;
}

export function EyeOffIcon({ className }: IconProps) {
  return <EyeOff strokeWidth={STROKE} aria-hidden="true" className={className} />;
}
