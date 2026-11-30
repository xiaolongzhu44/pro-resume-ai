export type TemplateId = 'classic' | 'modern' | 'minimal' | 'executive';

export type BuiltInSectionKey =
  | 'summary'
  | 'experience'
  | 'projects'
  | 'education'
  | 'skills'
  | 'certifications'
  | 'languages';

export type SectionId = BuiltInSectionKey | `custom:${string}`;

export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  website?: string;
  github?: string;
  linkedin?: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  highlights: string[];
}

export interface EducationItem {
  id: string;
  school: string;
  degree: string;
  major: string;
  location: string;
  startDate: string;
  endDate: string;
  gpa?: string;
  highlights: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  link?: string;
  startDate: string;
  endDate: string;
  techStack: string[];
  highlights: string[];
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  credentialId?: string;
}

export interface LanguageItem {
  id: string;
  language: string;
  proficiency: string;
}

export interface CustomSectionItem {
  id: string;
  title: string;
  subtitle?: string;
  date?: string;
  highlights: string[];
}

export interface CustomSection {
  id: string;
  title: string;
  items: CustomSectionItem[];
}

export interface ResumeData {
  id: string;
  name: string;
  updatedAt: string;
  personalInfo: PersonalInfo;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  projects: ProjectItem[];
  skills: SkillGroup[];
  certifications: CertificationItem[];
  languages: LanguageItem[];
  customSections: CustomSection[];
  sectionOrder: SectionId[];
  hiddenSections: SectionId[];
}

export type FontFamilyId = 'sans' | 'serif' | 'modern' | 'compact';

export interface ThemeConfig {
  templateId: TemplateId;
  primaryColor: string;
  fontFamily: FontFamilyId;
  fontSize: number; // base font size in px, e.g. 12 - 15
  lineHeight: number; // e.g. 1.35 - 1.7
  pagePadding: number; // padding in mm, e.g. 10 - 20
  autoFitOnePage: boolean;
  anonymizeMode: boolean;
}

export type CoverLetterTone = 'professional' | 'enthusiastic' | 'concise' | 'executive';

export interface CoverLetterData {
  targetRole: string;
  companyName: string;
  jdText: string;
  content: string;
  tone: CoverLetterTone;
}

export interface ResumeBundleExport {
  version: 1;
  exportedAt: string;
  resumes: ResumeData[];
  activeResumeId: string;
  theme: ThemeConfig;
  coverLetter: CoverLetterData;
}