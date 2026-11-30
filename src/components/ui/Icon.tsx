import {
  BookOpen,
  Cross,
  Heart,
  Lightbulb,
  Quote,
  Shield,
  Sprout,
  Users,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  book: BookOpen,
  heart: Heart,
  lightbulb: Lightbulb,
  cross: Cross,
  users: Users,
  sprout: Sprout,
  shield: Shield,
  quote: Quote,
};

export function FeatureIcon({ name, className }: { name?: string; className?: string }) {
  const Icon = ICONS[name ?? "book"] ?? BookOpen;
  return <Icon className={className} aria-hidden />;
}
