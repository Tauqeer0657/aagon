export interface Submission {
  id: string;
  reference_number: string;
  submitter_type: string;
  guardian_name: string;
  relation: string;
  mobile: string;
  email: string;
  locality: string;
  city: string;
  data: any;
  status: string;
  notes: string;
  consent: boolean;
  created_at: string;
}

export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  type: string;
  created_at: string;
}

export interface Match {
  id: string;
  profile1_id: string;
  profile2_id: string;
  status: string;
  notes: string;
  created_at: string;
  profile1?: Submission;
  profile2?: Submission;
}

export interface CMSConfig {
  [key: string]: any;
  siteName?: string;
  brand?: string;
  tagline?: string;
  optionalLine?: string;
  heroHeadline?: string;
  heroText?: string;
  heroImage?: string;
  trustText1?: string;
  trustText2?: string;
  privacyCards?: Array<{ icon: string; title: string; desc: string }>;
  howSteps?: Array<{ number: number; title: string; desc: string }>;
  formConfig?: {
    steps: Array<{
      step: number;
      title: string;
      fields: Array<{
        name: string;
        label: string;
        type: string;
        required?: boolean;
        options?: string[];
        placeholder?: string;
        help?: string;
      }>;
    }>;
  };
  faqs?: Array<{ q: string; a: string }>;
  testimonials?: Array<{ name: string; relation: string; quote: string }>;
  contact?: {
    whatsapp: string;
    email: string;
    phone: string;
    location: string;
    address: string;
  };
  footerPrivacy?: string;
  colors?: {
    navy: string;
    gold: string;
    ivory: string;
  };
}

export interface FormData {
  [key: string]: any;
  submitter_type?: string;
  guardian_name?: string;
  relation?: string;
  mobile?: string;
  email?: string;
  locality?: string;
  city?: string;
  candidate_type?: string;
  full_name?: string;
  father_name?: string;
  age?: string;
  birth_year?: string;
  height?: string;
  weight?: string;
  mother_tongue?: string;
  native_place?: string;
  current_city?: string;
  marital_status?: string;
  previous_marriage_details?: string;
  build?: string;
  complexion?: string;
  habits?: string;
  physical_status?: string;
  chronic_illness?: string;
  qualification?: string;
  college?: string;
  profession?: string;
  work_type?: string;
  organization?: string;
  financial_status?: string;
  religion?: string;
  community?: string;
  sub_community?: string;
  creed?: string;
  madhab?: string;
  religious_approach?: string;
  salaah?: string;
  fasting?: string;
  dress?: string;
  beard?: string;
  father_status?: string;
  mother_status?: string;
  siblings?: string;
  family_type?: string;
  family_values?: string;
  house?: string;
  vehicle?: string;
  family_more?: string;
  self_intro?: string;
  hobbies?: string;
  important_qualities?: string;
  photo_url?: string;
  biodata_url?: string;
  looking_for?: {
    candidate_type?: string;
    age_range?: string;
    height_range?: string;
    education?: string;
    profession?: string;
    employment?: string;
    financial?: string;
    religious_approach?: string;
    salaah?: string;
    fasting?: string;
    beard_dress?: string;
    creed?: string;
    community?: string;
    mother_tongue?: string;
    native_place?: string;
    relocation?: string;
    family_type?: string;
    physical_status?: string;
    habits?: string;
    timeline?: string;
    special_terms?: string;
  };
  consent_options?: string;
  consent_checkbox1?: boolean;
  consent_checkbox2?: boolean;
}
