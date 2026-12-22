export interface TimelineItem {
  id: string;
  period: string;
  title: string;
  description: string;
  isLast?: boolean;
  technologies?: string[];
}

export interface EducationItem {
  id: string;
  period: string;
  title: string;
  achievement?: string;
  certificateHref?: string;
}
