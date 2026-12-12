import {
  CalendarPlus,
  Camera,
  Check,
  CircleHelp,
  Clock,
  Copy,
  Eye,
  FileText,
  IndianRupee,
  Info,
  ImageIcon,
  ListChecks,
  Lock,
  MessageCircle,
  RotateCcw,
  ScrollText,
  Send,
  Square,
  TriangleAlert,
  Type,
  Upload,
  Volume2,
  X,
  type LucideIcon,
} from "lucide-react";

// One place that maps our icon names to Lucide. Decorative: always hidden from screen readers.
const ICONS = {
  camera: Camera,
  file: FileText,
  check: Check,
  warn: TriangleAlert,
  info: Info,
  clock: Clock,
  rupee: IndianRupee,
  todo: ListChecks,
  speaker: Volume2,
  stop: Square,
  copy: Copy,
  calendar: CalendarPlus,
  reset: RotateCcw,
  chat: MessageCircle,
  close: X,
  upload: Upload,
  lock: Lock,
  image: ImageIcon,
  type: Type,
  send: Send,
  summary: ScrollText,
  eye: Eye,
  help: CircleHelp,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

export default function Icon({ name, size = 20, className }: { name: IconName; size?: number; className?: string }) {
  const Cmp = ICONS[name];
  return <Cmp aria-hidden="true" size={size} strokeWidth={2} className={`shrink-0 ${className ?? ""}`} />;
}
