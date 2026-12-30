export type AppMode = 'work' | 'afterwork';
export type Language = 'en' | 'zh-HK';
export type ViewMode = '3d' | 'classic';
export type ZoneId = 'about' | 'timeline' | 'projects' | 'skills' | 'certs';

export interface LocalizedText {
  en: string;
  'zh-HK': string;
}

export type Vec3Tuple = [number, number, number];

export interface ZoneConfig {
  id: ZoneId;
  target: Vec3Tuple;
  cameraTarget?: Vec3Tuple;
  cameraPosition: Vec3Tuple;
  badgeOffset: Vec3Tuple;
  ferryAnchor?: Vec3Tuple;
  afterWorkActive: boolean;
  workLabel: LocalizedText;
  afterWorkLabel: LocalizedText;
  workSubtitle: LocalizedText;
  afterWorkSubtitle: LocalizedText;
  placeholderNote: LocalizedText;
}

export interface EmailParts {
  local: string;
  domain: string;
}

export interface ProfileData {
  name: LocalizedText;
  title: LocalizedText;
  tagline: LocalizedText;
  locationAvailability: LocalizedText;
  emailParts: EmailParts;
  githubUrl: string;
  githubLabel: string;
  linkedinUrl: string;
  linkedinLabel: string;
}

export interface KpiCardItem {
  value: LocalizedText;
  label: LocalizedText;
}

export interface ExperienceItem {
  id: string;
  role: LocalizedText;
  organization: LocalizedText;
  period: LocalizedText;
  badge?: LocalizedText;
  bullets: LocalizedText[];
}

export interface EducationItem {
  id: string;
  degree: LocalizedText;
  institution: LocalizedText;
  period: LocalizedText;
  logoFile: string;
  monogram: string;
  highlights?: LocalizedText;
}

export interface ProjectItem {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  kpi: LocalizedText;
  summary: LocalizedText;
  stack: string[];
  link?: string;
  statusBadge?: {
    kind: 'confidential' | 'research';
    label: LocalizedText;
  };
}

export interface SkillGroup {
  id: string;
  category: LocalizedText;
  items: string[];
  proof: LocalizedText;
}

export interface CertificationItem {
  id: string;
  title: LocalizedText;
  issuer: LocalizedText;
  meta: LocalizedText;
}

export interface ResearchFocusItem {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
}

export interface WorkContent {
  about: {
    bio: LocalizedText;
    kpis: KpiCardItem[];
  };
  timeline: {
    experience: ExperienceItem[];
    education: EducationItem[];
  };
  projects: ProjectItem[];
  skills: SkillGroup[];
  certsAndLabs: {
    certifications: CertificationItem[];
    researchFocus: ResearchFocusItem[];
  };
}

export interface LifeStillnessCardItem {
  id: string;
  kind: 'cat' | 'sado' | 'bouldering' | 'cantopop';
  title: LocalizedText;
  description: LocalizedText;
  imageFile?: string;
  imageAspect?: '4/3' | '16/9';
  placeholderHint?: LocalizedText;
}

export interface PhotoBoothFrameItem {
  id: string;
  frameNumber: string;
  imageFile: string;
  caption: LocalizedText;
  placeholderHint: LocalizedText;
}

export interface AfterWorkContent {
  offDuty: {
    profileImageFile: string;
    profilePlaceholderHint: LocalizedText;
    identityTags: LocalizedText[];
    bio: LocalizedText;
    quoteLabel: LocalizedText;
    quote: LocalizedText;
    chatButtonLabel: LocalizedText;
  };
  lifeAndStillness: LifeStillnessCardItem[];
  photoBooth: {
    intro: LocalizedText;
    photos: PhotoBoothFrameItem[];
  };
}

export interface UICopy {
  modes: {
    work: LocalizedText;
    afterwork: LocalizedText;
    workShort: LocalizedText;
    afterworkShort: LocalizedText;
    onboardingHint: LocalizedText;
  };
  valueCard: {
    role: LocalizedText;
    mobileRoleShort: LocalizedText;
    valueProposition: LocalizedText;
    proofPills: LocalizedText[];
    primaryCta: LocalizedText;
    secondaryCta: LocalizedText;
    expandLabel: LocalizedText;
    collapseLabel: LocalizedText;
  };
  quickContact: {
    modalTitle: LocalizedText;
    availabilityBadge: LocalizedText;
    copiedLabel: LocalizedText;
  };
  hud: {
    classicView: LocalizedText;
    interactive3D: LocalizedText;
    atsPdf: LocalizedText;
    overview: LocalizedText;
    copyEmail: LocalizedText;
    emailCopied: LocalizedText;
    emailCopyFailed: LocalizedText;
    close: LocalizedText;
    exploreHint: LocalizedText;
    pauseOrbit: LocalizedText;
    resumeOrbit: LocalizedText;
    prevZone: LocalizedText;
    nextZone: LocalizedText;
    phasePlaceholderTag: LocalizedText;
  };
  preloader: {
    initializing: LocalizedText;
    creatingCanvas: LocalizedText;
    buildingTerrain: LocalizedText;
    ready: LocalizedText;
    skipToClassic: LocalizedText;
    webglUnavailableTitle: LocalizedText;
    webglUnavailableBody: LocalizedText;
    openClassicNow: LocalizedText;
    mobileCompactHint: LocalizedText;
  };
  sections: {
    aboutContact: LocalizedText;
    experience: LocalizedText;
    education: LocalizedText;
    projects: LocalizedText;
    skills: LocalizedText;
    certificationsHonors: LocalizedText;
    researchFocus: LocalizedText;
    proofLabel: LocalizedText;
    viewRepository: LocalizedText;
    offDuty: LocalizedText;
    lifeStillness: LocalizedText;
    photoBooth: LocalizedText;
    zoomPhotoHint: LocalizedText;
    portraitSlotPlaceholder: LocalizedText;
    switchToWorkBanner: LocalizedText;
    switchToWorkButton: LocalizedText;
    atsModalTitle: LocalizedText;
    atsEnglishNote: LocalizedText;
    printSavePdf: LocalizedText;
    contactHeading: LocalizedText;
    summaryHeading: LocalizedText;
    selectedProjectsHeading: LocalizedText;
    technicalSkillsHeading: LocalizedText;
    highlightsLabel: LocalizedText;
    photoSlotPlaceholder: LocalizedText;
    sceneErrorTitle: LocalizedText;
    sceneErrorBody: LocalizedText;
  };
}

export interface PortfolioData {
  profile: ProfileData;
  overviewCamera: {
    position: Vec3Tuple;
    target: Vec3Tuple;
  };
  zones: ZoneConfig[];
  work: WorkContent;
  afterWork: AfterWorkContent;
  ui: UICopy;
}
