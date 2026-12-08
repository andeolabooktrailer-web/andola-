export type ProjectCategory =
  | 'All'
  | 'YouTube'
  | 'Documentary'
  | 'Commercial'
  | 'Short-Form'
  | 'Motion Graphics'
  | 'Color & Transitions';

export type ProjectOriginLabel =
  | 'Practice Edit · Demonstration'
  | 'Studio Spec · Demonstration'
  | 'Personal Experiment · Demonstration';

export interface VideoProject {
  id: string;
  slug: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  originLabel: ProjectOriginLabel;
  duration: string;
  aspectRatio: '16:9' | '9:16';
  thumbnailUrl: string;
  videoUrl: string;
  shortDescription: string;
  overview: string;
  creativeObjective: string;
  editingApproach: string;
  toolsUsed: string[];
  colorProfile?: string;
  frameRate?: string;
}

export interface StudioService {
  number: string;
  id: string;
  title: string;
  shortSummary: string;
  deliverables: string[];
  quoteVideoType: string;
}

export type ReviewStatus = 'pending' | 'approved' | 'rejected';

export interface PublicReview {
  id: string;
  clientName: string;
  projectCategory: string;
  rating: number;
  formattedHeadline?: string;
  reviewText: string;
  testimonialVideoUrl?: string;
  createdAt: string;
  approvedAt?: string;
}

export interface AdminReview extends PublicReview {
  email: string;
  status: ReviewStatus;
  consentGiven: boolean;
}

export interface QuoteInquiry {
  id: string;
  clientName: string;
  email: string;
  videoType: string;
  duration: string;
  scriptRequirement: string;
  budgetRange: string;
  deadline: string;
  requirements: string;
  createdAt: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  projectInterest: string;
  message: string;
  createdAt: string;
}
