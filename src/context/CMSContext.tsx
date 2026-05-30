import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CMSConfig } from '../types';

interface CMSContextType {
  config: CMSConfig;
  loading: boolean;
  refreshConfig: () => void;
  updateConfig: (key: string, value: any) => Promise<void>;
  updateMultiple: (updates: Record<string, any>) => Promise<void>;
  isStaff: boolean;
  setIsStaff: (val: boolean) => void;
}

const CMSContext = createContext<CMSContextType | undefined>(undefined);

const defaultConfig: CMSConfig = {
  siteName: "Rishta Nawishta",
  brand: "BOND and BEYOND",
  tagline: "Rishtas with Trust, Privacy & Care",
  optionalLine: "Rishtas Made in Heaven — We Facilitate",
  heroHeadline: "Private, Respectful Matrimonial Matchmaking",
  heroText: "Submit your confidential marriage proposal profile. Our team reviews, shortlists, and facilitates suitable alliances with privacy, dignity, and consent.",
  heroImage: "/images/hero-family.jpg",
  trustText1: "Strictly Confidential — For Internal Records Only",
  trustText2: "Accessed only by authorized staff for matchmaking purposes.",
  privacyCards: [
    { icon: "Shield", title: "Profiles Not Public", desc: "Your information is never displayed publicly, browsed, or searchable. Data stays internal." },
    { icon: "UserCheck", title: "Staff-Reviewed Matching", desc: "Experienced matchmakers personally review every profile and suggest suitable alliances." },
    { icon: "Handshake", title: "Shared Only After Consent", desc: "Family details are shared exclusively after both parties give explicit consent." },
    { icon: "Users", title: "Family & Guardian Friendly", desc: "Parents, guardians, and trusted relatives may submit on behalf of the candidate." }
  ],
  howSteps: [
    { number: 1, title: "Submit Privately", desc: "Complete our confidential multi-step form. Your details are encrypted and visible only to our authorized staff." },
    { number: 2, title: "Staff Review", desc: "Our experienced team carefully reviews the profile for completeness, compatibility factors, and family values." },
    { number: 3, title: "Internal Matching", desc: "We cross-reference preferences internally against our private database to identify suitable matches." },
    { number: 4, title: "Confidential Discussion", desc: "We contact both families privately to discuss the potential alliance with full respect and discretion." },
    { number: 5, title: "Consent & Connection", desc: "Only after mutual agreement, we facilitate direct contact between the families under agreed terms." }
  ],
  formConfig: {
    steps: [
      {
        step: 1,
        title: "Submitter Information",
        fields: [
          { name: "submitter_type", label: "Submitting as", type: "select", required: true, options: ["Self", "Parent", "Guardian", "Relative", "Staff", "Community Reference"] },
          { name: "guardian_name", label: "Guardian / Parent Name", type: "text", required: false, placeholder: "Full name of guardian" },
          { name: "relation", label: "Your Relation to Candidate", type: "text", required: false, placeholder: "e.g. Father, Mother, Brother, Uncle" },
          { name: "mobile", label: "Mobile Number", type: "text", required: true, placeholder: "+92 300 1234567" },
          { name: "email", label: "Email Address", type: "email", required: true, placeholder: "your@email.com" },
          { name: "locality", label: "Locality / Area", type: "text", required: true, placeholder: "e.g. DHA Phase 5" },
          { name: "city", label: "City", type: "text", required: true, placeholder: "e.g. Lahore, Karachi, Islamabad" }
        ]
      },
      {
        step: 2,
        title: "Basic Profile",
        fields: [
          { name: "candidate_type", label: "Bride or Groom", type: "select", required: true, options: ["Bride", "Groom"] },
          { name: "full_name", label: "Full Name", type: "text", required: true, placeholder: "Full legal name" },
          { name: "father_name", label: "Father / Guardian Name", type: "text", required: false, placeholder: "Optional" },
          { name: "age", label: "Current Age", type: "text", required: true, placeholder: "28" },
          { name: "birth_year", label: "Year of Birth", type: "text", required: true, placeholder: "1996" },
          { name: "height", label: "Height", type: "text", required: true, placeholder: "5'7\" or 170 cm" },
          { name: "weight", label: "Weight", type: "text", required: false, placeholder: "65 kg" },
          { name: "mother_tongue", label: "Mother Tongue", type: "text", required: true, placeholder: "Urdu, Punjabi, Sindhi etc." },
          { name: "native_place", label: "Native Place / Village", type: "text", required: true, placeholder: "Ancestral village or city" },
          { name: "current_city", label: "Current City of Residence", type: "text", required: true },
          { name: "marital_status", label: "Marital Status", type: "select", required: true, options: ["Never Married", "Divorced", "Widowed"] },
          { name: "previous_marriage_details", label: "Details if Previously Married", type: "textarea", required: false, placeholder: "If divorced/widowed: with/without children, duration etc. (optional)" }
        ]
      },
      {
        step: 3,
        title: "Appearance & Lifestyle",
        fields: [
          { name: "build", label: "Build / Physique", type: "select", required: true, options: ["Slim", "Average", "Athletic", "Heavy"] },
          { name: "complexion", label: "Complexion", type: "select", required: true, options: ["Fair", "Wheatish", "Medium", "Dark"] },
          { name: "habits", label: "Habits", type: "select", required: true, options: ["Non-smoker / Non-drinker", "Occasional", "Regular smoker"] },
          { name: "physical_status", label: "Physical Status", type: "select", required: true, options: ["Normal", "Physically Challenged"] },
          { name: "chronic_illness", label: "Chronic Illness / Medical Condition (Optional)", type: "textarea", required: false, placeholder: "Please mention if any (confidential)" }
        ]
      },
      {
        step: 4,
        title: "Education & Profession",
        fields: [
          { name: "qualification", label: "Highest Qualification", type: "text", required: true, placeholder: "BSc, MBA, MBBS, Masters etc." },
          { name: "college", label: "College / University", type: "text", required: false },
          { name: "profession", label: "Profession / Occupation", type: "text", required: true, placeholder: "Doctor, Engineer, Teacher, Business" },
          { name: "work_type", label: "Employment Type", type: "select", required: true, options: ["Private Sector", "Government", "Business / Self-employed", "Homemaker"] },
          { name: "organization", label: "Organization / Company (Optional)", type: "text", required: false },
          { name: "financial_status", label: "Financial Status (Optional)", type: "textarea", required: false, placeholder: "Income range, assets etc. (confidential)" }
        ]
      },
      {
        step: 5,
        title: "Religion & Community",
        fields: [
          { name: "religion", label: "Religion", type: "select", required: true, options: ["Islam", "Other"] },
          { name: "community", label: "Community / Biradri", type: "text", required: true, placeholder: "e.g. Rajput, Sheikh, Syed, Pathan, Memon" },
          { name: "sub_community", label: "Sub-Community / Clan (Optional)", type: "text", required: false },
          { name: "creed", label: "Creed / Sect", type: "select", required: true, options: ["Sunni", "Shia", "Ahmadi", "Other"] },
          { name: "madhab", label: "Madhab / School of Thought", type: "select", required: false, options: ["Hanafi", "Shafi'i", "Maliki", "Hanbali", "Jafari", "Not Applicable"] },
          { name: "religious_approach", label: "Religious Approach", type: "select", required: true, options: ["Practicing", "Moderately Practicing", "Cultural Muslim"] },
          { name: "salaah", label: "Regular Salaah (Prayer)", type: "select", required: true, options: ["Yes - 5 times", "Most times", "Occasionally", "No"] },
          { name: "fasting", label: "Fasting in Ramadan", type: "select", required: true, options: ["Yes - Full", "Partial", "No"] },
          { name: "dress", label: "Dress Preference", type: "select", required: true, options: ["Modest / Hijab", "Traditional", "Modern modest", "Western"] },
          { name: "beard", label: "Beard (for Grooms)", type: "select", required: false, options: ["Full beard", "Trimmed", "Clean shaven", "Not applicable"] }
        ]
      },
      {
        step: 6,
        title: "Family Background",
        fields: [
          { name: "father_status", label: "Father's Status", type: "select", required: true, options: ["Alive", "Deceased"] },
          { name: "mother_status", label: "Mother's Status", type: "select", required: true, options: ["Alive", "Deceased"] },
          { name: "siblings", label: "Number of Siblings", type: "text", required: true, placeholder: "2 brothers, 1 sister" },
          { name: "family_type", label: "Family Type", type: "select", required: true, options: ["Nuclear", "Joint / Extended"] },
          { name: "family_values", label: "Family Values & Culture", type: "textarea", required: true, placeholder: "Describe family values, traditions, religious practices" },
          { name: "house", label: "House / Property (Optional)", type: "text", required: false, placeholder: "Own house, rented apartment etc." },
          { name: "vehicle", label: "Vehicle (Optional)", type: "text", required: false },
          { name: "family_more", label: "More About Family (Optional)", type: "textarea", required: false }
        ]
      },
      {
        step: 7,
        title: "About the Candidate",
        fields: [
          { name: "self_intro", label: "Self / Family Introduction", type: "textarea", required: true, placeholder: "A short, heartfelt description written by the candidate or family. Highlight personality, values, goals..." },
          { name: "hobbies", label: "Hobbies & Interests", type: "text", required: false, placeholder: "Reading, cooking, travelling, Quran recitation..." },
          { name: "important_qualities", label: "Important Qualities You Seek / Offer", type: "textarea", required: true, placeholder: "Kindness, faith, education, family orientation..." },
          { name: "photo_url", label: "Photo URL (Optional & Private)", type: "text", required: false, placeholder: "Private photo link (only shared with consent)" },
          { name: "biodata_url", label: "Biodata / CV Link (Optional)", type: "text", required: false }
        ]
      },
      {
        step: 8,
        title: "Looking For (Preferences)",
        fields: [
          { name: "looking_candidate_type", label: "Looking for Bride or Groom", type: "select", required: true, options: ["Bride", "Groom"] },
          { name: "looking_age_range", label: "Preferred Age Range", type: "text", required: true, placeholder: "24-30 years" },
          { name: "looking_height_range", label: "Preferred Height", type: "text", required: false, placeholder: "5'4\" - 5'10\"" },
          { name: "looking_education", label: "Minimum Education", type: "text", required: false },
          { name: "looking_profession", label: "Preferred Profession", type: "text", required: false },
          { name: "looking_employment", label: "Employment Preference", type: "select", required: false, options: ["Any", "Private", "Government", "Business", "Homemaker"] },
          { name: "looking_financial", label: "Financial Expectation", type: "text", required: false },
          { name: "looking_religious_approach", label: "Religious Approach", type: "select", required: false, options: ["Practicing", "Moderately Practicing", "Any"] },
          { name: "looking_salaah", label: "Salaah Preference", type: "select", required: false, options: ["5 times", "Regular", "Any"] },
          { name: "looking_fasting", label: "Fasting Preference", type: "select", required: false, options: ["Full Ramadan", "Any"] },
          { name: "looking_beard_dress", label: "Beard / Dress Preference", type: "text", required: false, placeholder: "Full beard, modest dressing" },
          { name: "looking_creed", label: "Preferred Creed / Sect", type: "text", required: false },
          { name: "looking_community", label: "Preferred Community", type: "text", required: false },
          { name: "looking_mother_tongue", label: "Preferred Mother Tongue", type: "text", required: false },
          { name: "looking_native_place", label: "Preferred Native Place", type: "text", required: false },
          { name: "looking_relocation", label: "Willing to Relocate?", type: "select", required: false, options: ["Yes", "No", "Depends"] },
          { name: "looking_family_type", label: "Preferred Family Type", type: "select", required: false, options: ["Nuclear", "Joint", "Any"] },
          { name: "looking_physical", label: "Physical Status Preference", type: "select", required: false, options: ["Normal", "Any"] },
          { name: "looking_habits", label: "Habits Preference", type: "select", required: false, options: ["Non-smoker", "Any"] },
          { name: "looking_timeline", label: "Preferred Timeline for Marriage", type: "text", required: false, placeholder: "Within 6 months / 1 year" },
          { name: "looking_special_terms", label: "Any Special Terms or Expectations", type: "textarea", required: false, placeholder: "Details about expectations from the alliance" }
        ]
      },
      {
        step: 9,
        title: "Consent & Final",
        fields: [
          { name: "consent_options", label: "Profile Sharing Preference", type: "select", required: true, options: ["Strictly Confidential — Internal use only", "Can be shared with matching alliance (with consent)"] },
          { name: "consent_checkbox1", label: "I understand my profile will not be displayed publicly and will be used only for internal matchmaking.", type: "checkbox", required: true },
          { name: "consent_checkbox2", label: "I allow authorized staff to contact me regarding suitable matrimonial alliances.", type: "checkbox", required: true }
        ]
      }
    ]
  },
  faqs: [
    { q: "Will my profile be visible publicly?", a: "Absolutely not. This is not a dating app or public directory. All profiles are confidential and accessible only to our authorized staff for matchmaking purposes." },
    { q: "Is this a dating site or matrimonial app?", a: "No. Rishta Nawishta is a professional, staff-managed matrimonial consultancy. There is no browsing, swiping, or public profiles. We facilitate private, dignified introductions between families." },
    { q: "Can parents or guardians submit a profile?", a: "Yes. Family members, guardians, and trusted community references are welcome and encouraged to submit on behalf of the bride or groom." },
    { q: "Who sees my personal details?", a: "Only authorized, trained staff members review profiles. No other users or families can access your information without your explicit consent." },
    { q: "When will my details be shared with a potential match?", a: "Never without your prior written or verbal consent. We discuss potential matches privately with both sides first, and only proceed with sharing contact information after mutual agreement." },
    { q: "How long does the process take?", a: "It varies. Some alliances are facilitated within weeks, while others may take several months depending on specific preferences and availability of suitable matches." }
  ],
  testimonials: [
    { name: "Mrs. Saima Rahman", relation: "Mother of the Bride, Lahore", quote: "The team handled everything with such dignity and privacy. They found a wonderful match for our daughter within three months. We are truly grateful." },
    { name: "Mr. Imran Malik", relation: "Father of the Groom, Karachi", quote: "Professional, discreet, and genuinely caring. They understood our family values perfectly. Highly recommended for anyone seeking a respectful alliance." }
  ],
  contact: {
    whatsapp: "+92 321 9876543",
    email: "care@rishtanawishta.com",
    phone: "+92 51 234 5678",
    location: "Islamabad, Pakistan",
    address: "F-8 Markaz, Islamabad"
  },
  footerPrivacy: "All submissions are treated with strict confidentiality. Data is used solely for internal matchmaking and is never sold, shared publicly, or used for any other purpose. We follow the highest standards of privacy and family dignity.",
  colors: {
    navy: "#0f2c59",
    gold: "#c5a46e",
    ivory: "#f8f1e3"
  }
};

export function CMSProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<CMSConfig>(defaultConfig);
  const [loading, setLoading] = useState(true);
  const [isStaff, setIsStaff] = useState(false);

  const refreshConfig = async () => {
    try {
      const res = await fetch('/api/cms');
      if (res.ok) {
        const data = await res.json();
        if (Object.keys(data).length > 0) {
          setConfig({ ...defaultConfig, ...data });
        }
      }
    } catch (e) {
      console.log('Using default config');
    } finally {
      setLoading(false);
    }
  };

  const updateConfig = async (key: string, value: any) => {
    const token = localStorage.getItem('staff_token');
    const res = await fetch('/api/cms', {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
      },
      body: JSON.stringify({ key, value })
    });
    if (!res.ok) throw new Error('Update failed');
    await refreshConfig();
  };

  const updateMultiple = async (updates: Record<string, any>) => {
    const token = localStorage.getItem('staff_token');
    const res = await fetch('/api/cms', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
      },
      body: JSON.stringify(updates)
    });
    if (!res.ok) throw new Error('Batch update failed');
    await refreshConfig();
  };

  useEffect(() => {
    refreshConfig();
  }, []);

  return (
    <CMSContext.Provider value={{ 
      config, 
      loading, 
      refreshConfig, 
      updateConfig, 
      updateMultiple,
      isStaff,
      setIsStaff 
    }}>
      {children}
    </CMSContext.Provider>
  );
}

export const useCMS = () => {
  const context = useContext(CMSContext);
  if (!context) throw new Error('useCMS must be used within CMSProvider');
  return context;
};
