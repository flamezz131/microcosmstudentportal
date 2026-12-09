import { Award, FlaskConical, Lightbulb, Medal, Mic, Rocket, Trophy, Users } from "lucide-react";
import type { AchievementCategory } from "@/types";

/** Recognition badge icon per achievement category. */
export const achievementIcons: Record<AchievementCategory, typeof Award> = {
  Hackathon: Rocket,
  Competition: Trophy,
  Conference: Mic,
  Research: FlaskConical,
  "Innovation Challenge": Lightbulb,
  "Student Leadership": Users,
  "Project Achievement": Medal,
  "Organizational Milestone": Award,
};
