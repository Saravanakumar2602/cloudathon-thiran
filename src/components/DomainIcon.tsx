import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  Blocks,
  Brain,
  Building2,
  Cloud,
  Cpu,
  Database,
  Factory,
  HeartPulse,
  Lightbulb,
  Shield,
  Sparkles,
  Sprout,
} from "lucide-react";
import type { ProjectDomain } from "@/data/event";

const DOMAIN_ICON_MAP: Record<ProjectDomain["iconName"], LucideIcon> = {
  brain: Brain,
  cloud: Cloud,
  cpu: Cpu,
  shield: Shield,
  database: Database,
  heartPulse: HeartPulse,
  sprout: Sprout,
  building: Building2,
  factory: Factory,
  blocks: Blocks,
  sparkles: Sparkles,
  alertTriangle: AlertTriangle,
  lightbulb: Lightbulb,
};

interface DomainIconProps {
  name: ProjectDomain["iconName"];
  className?: string;
}

export default function DomainIcon({ name, className = "h-5 w-5" }: DomainIconProps) {
  const Icon = DOMAIN_ICON_MAP[name];
  return <Icon className={className} aria-hidden="true" />;
}
