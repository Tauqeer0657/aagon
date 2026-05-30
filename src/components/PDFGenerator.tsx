import React from 'react';
import jsPDF from 'jspdf';
import { Submission } from '../types';
import { useCMS } from '../context/CMSContext';
import { X, Download, Printer } from 'lucide-react';

interface PDFGeneratorProps {
  submission: Submission | null;
  onClose: () => void;
}

export const PDFGenerator: React.FC<PDFGeneratorProps> = ({ submission, onClose }) => {
  const { config } = useCMS();

  if (!submission) return null;

  const data = submission.data || {};
  const ref = submission.reference_number;
  const created = new Date(submission.created_at).toLocaleDateString('en-GB', { 
    day: 'numeric', month: 'long', year: 'numeric' 
  });

  const generatePDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    const margin = 22;
    let y = 28;

    // Colors from CMS or defaults
    const navy = config.colors?.navy || '#0f2c59';
    const gold = config.colors?.gold || '#c5a46e';

    // Header bar
    doc.setFillColor(15, 44, 89);
    doc.rect(0, 0, pageWidth, 36, 'F');
    
    doc.setTextColor(197, 164, 110);
    doc.setFontSize(13);
    doc.text("RISHTA NAWISHTA", margin, 15);
    doc.setFontSize(9);
    doc.text("BOND AND BEYOND  •  PRIVATE & CONFIDENTIAL", margin, 22);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text("CONFIDENTIAL MATRIMONIAL PROFILE", pageWidth - margin - 60, 15, { align: 'right' });
    doc.text("Reference: " + ref, pageWidth - margin - 60, 22, { align: 'right' });

    y = 48;

    // Title
    doc.setTextColor(15, 44, 89);
    doc.setFontSize(16);
    doc.text("CONFIDENTIAL PROFILE SUMMARY", margin, y);
    y += 6;
    doc.setDrawColor(197, 164, 110);
    doc.line(margin, y, pageWidth - margin, y);
    y += 12;

    // Submitter & Candidate
    doc.setFontSize(11);
    doc.setTextColor(75, 85, 99);
    doc.text("SUBMITTED BY: " + (submission.submitter_type || "Self") + (submission.guardian_name ? " (" + submission.guardian_name + ")" : ""), margin, y);
    y += 7;
    doc.text("CANDIDATE: " + (data.full_name || "N/A") + "  •  " + (data.candidate_type || "") + "  •  Age: " + (data.age || ""), margin, y);
    y += 14;

    // Helper function
    const addSection = (title: string, content: string[]) => {
      doc.setFillColor(248, 241, 227);
      doc.rect(margin - 2, y - 5, pageWidth - 2 * margin + 4, 8, 'F');
      doc.setTextColor(15, 44, 89);
      doc.setFontSize(10);
      doc.text(title.toUpperCase(), margin, y);
      y += 9;
      
      doc.setTextColor(55, 65, 81);
      doc.setFontSize(10);
      content.forEach(line => {
        if (y > 260) { doc.addPage(); y = 25; }
        doc.text("•  " + line, margin + 4, y);
        y += 6.5;
      });
      y += 6;
    };

    // Basic Profile
    addSection("Basic Profile", [
      `Full Name: ${data.full_name || '-'}`,
      `Father/Guardian: ${data.father_name || '-'}`,
      `Age / Birth Year: ${data.age || '-'} / ${data.birth_year || '-'}`,
      `Height / Weight: ${data.height || '-'} / ${data.weight || '-'}`,
      `Mother Tongue: ${data.mother_tongue || '-'}`,
      `Native Place: ${data.native_place || '-'}`,
      `Current City: ${data.current_city || '-'}`,
      `Marital Status: ${data.marital_status || '-'}`,
    ]);

    // Appearance
    addSection("Appearance & Lifestyle", [
      `Build: ${data.build || '-'}  •  Complexion: ${data.complexion || '-'}`,
      `Habits: ${data.habits || '-'}`,
      `Physical Status: ${data.physical_status || '-'}`,
      data.chronic_illness ? `Medical: ${data.chronic_illness}` : ''
    ].filter(Boolean));

    // Education
    addSection("Education & Work", [
      `${data.qualification || '-'} from ${data.college || 'N/A'}`,
      `Profession: ${data.profession || '-'}`,
      `Work Type: ${data.work_type || '-'}  •  ${data.organization || ''}`,
    ]);

    // Religion
    addSection("Religion & Community", [
      `${data.religion || ''} • ${data.community || ''} • ${data.creed || ''}`,
      `Madhab: ${data.madhab || '-'}  •  Approach: ${data.religious_approach || '-'}`,
      `Salaah: ${data.salaah || '-'}  •  Fasting: ${data.fasting || '-'}  •  Dress: ${data.dress || '-'}`,
    ]);

    // Family
    addSection("Family Background", [
      `Father: ${data.father_status || '-'}  •  Mother: ${data.mother_status || '-'}`,
      `Siblings: ${data.siblings || '-'}`,
      `Family Type: ${data.family_type || '-'}`,
    ]);

    // About
    if (data.self_intro) {
      addSection("About the Candidate", [
        data.self_intro.substring(0, 240) + (data.self_intro.length > 240 ? "..." : "")
      ]);
    }

    // Looking For
    if (data.looking_for) {
      const lf = data.looking_for;
      addSection("Preferences — Looking For", [
        `Candidate: ${lf.candidate_type || '-'}  •  Age: ${lf.age_range || '-'}`,
        `Education / Profession: ${lf.education || '-'} / ${lf.profession || '-'}`,
        `Religious: ${lf.religious_approach || '-'}  •  Salaah: ${lf.salaah || '-'}`,
        `Community: ${lf.community || '-'}  •  Relocation: ${lf.relocation || '-'}`,
        `Timeline: ${lf.timeline || '-'}`,
      ]);
    }

    // Consent
    y += 4;
    doc.setTextColor(15, 44, 89);
    doc.setFontSize(10);
    doc.text("CONSENT STATUS", margin, y);
    y += 8;
    doc.setTextColor(55, 65, 81);
    doc.setFontSize(9.5);
    doc.text("Profile Sharing: " + (data.consent_options || "Strictly Confidential"), margin, y);
    y += 6;
    doc.text("Consent Acknowledged: " + (submission.consent ? "YES" : "PENDING"), margin, y);
    y += 14;

    // Footer
    doc.setFillColor(15, 44, 89);
    doc.rect(0, 272, pageWidth, 25, 'F');
    doc.setTextColor(197, 164, 110);
    doc.setFontSize(8);
    doc.text("STRICTLY CONFIDENTIAL — FOR AUTHORIZED STAFF USE ONLY", pageWidth / 2, 281, { align: 'center' });
    doc.setTextColor(255, 255, 255);
    doc.text("Rishta Nawishta • " + created + " • Reference " + ref, pageWidth / 2, 290, { align: 'center' });

    doc.save(`RishtaNawishta_${ref}.pdf`);
  };

  // Beautiful on-screen preview
  return (
    <div className="fixed inset-0 bg-black/80 z-[80] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-[820px] rounded-2xl overflow-hidden shadow-2xl">
        <div className="px-8 py-5 bg-[#0f2c59] flex justify-between items-center text-white">
          <div>
            <div className="font-serif text-lg">Confidential Profile Preview</div>
            <div className="text-[#c5a46e] text-xs tracking-widest">STAFF USE ONLY • {ref}</div>
          </div>
          <div className="flex gap-3">
            <button onClick={generatePDF} className="flex items-center gap-2 bg-[#c5a46e] text-[#0f2c59] px-5 py-2 rounded-full text-sm font-medium hover:bg-white transition">
              <Download size={16} /> DOWNLOAD PDF
            </button>
            <button onClick={onClose} className="text-white/70 hover:text-white"><X size={22} /></button>
          </div>
        </div>

        <div className="pdf-preview p-9 max-h-[70vh] overflow-auto text-[14.5px] leading-relaxed">
          <div className="flex justify-between border-b pb-5 mb-6">
            <div>
              <div className="text-[#0f2c59] font-serif text-3xl tracking-tight">RISHTA NAWISHTA</div>
              <div className="text-[#c5a46e] text-sm -mt-1">BOND AND BEYOND</div>
            </div>
            <div className="text-right text-sm">
              <div className="font-semibold text-[#0f2c59]">CONFIDENTIAL</div>
              <div>Ref: <span className="font-mono">{ref}</span></div>
              <div>{created}</div>
            </div>
          </div>

          <div className="uppercase text-xs tracking-widest text-[#c5a46e] mb-1">CANDIDATE</div>
          <div className="text-2xl font-serif text-[#0f2c59] mb-1">{data.full_name || "Candidate Name"}</div>
          <div className="text-[#4b5563]">{data.candidate_type} • {data.age} years • {data.city}</div>

          <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-6 text-sm">
            <div>
              <div className="font-semibold text-[#0f2c59] mb-1">SUBMITTED BY</div>
              <div>{submission.submitter_type} {submission.guardian_name && `(${submission.guardian_name})`}</div>
              <div className="text-xs mt-1 text-[#6b7280]">{submission.mobile} • {submission.email}</div>
            </div>
            <div>
              <div className="font-semibold text-[#0f2c59] mb-1">CONTACT PREFERENCE</div>
              <div>{data.consent_options || "Strictly Confidential"}</div>
              <div className="text-xs mt-1">Consent: {submission.consent ? "Given" : "Pending"}</div>
            </div>
          </div>

          <div className="my-8 border-t border-[#d4c3a3]" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-9 text-[13.5px]">
            <div>
              <strong className="text-[#0f2c59]">Religion &amp; Community</strong><br />
              {data.religion} • {data.community} • {data.creed}<br />
              Salaah: {data.salaah} • Fasting: {data.fasting}
            </div>
            <div>
              <strong className="text-[#0f2c59]">Education &amp; Work</strong><br />
              {data.qualification} — {data.profession}<br />
              {data.work_type}
            </div>
            <div className="mt-5">
              <strong className="text-[#0f2c59]">Family</strong><br />
              {data.family_type} family • {data.siblings}
            </div>
            <div className="mt-5">
              <strong className="text-[#0f2c59]">Looking For</strong><br />
              {data.looking_for?.age_range || "—"} • {data.looking_for?.community || ""}
            </div>
          </div>

          {data.self_intro && (
            <div className="mt-8 bg-[#f8f1e3] p-5 rounded text-sm">
              <div className="font-semibold mb-2 text-[#0f2c59]">ABOUT THE CANDIDATE</div>
              {data.self_intro}
            </div>
          )}

          <div className="mt-8 pt-5 border-t text-xs text-[#6b7280]">
            This document is strictly confidential. For authorized staff use only. Generated by Rishta Nawishta internal system.
          </div>
        </div>

        <div className="bg-[#f8f1e3] px-8 py-4 flex gap-3 text-sm">
          <button onClick={generatePDF} className="btn-gold flex-1 flex items-center justify-center gap-2">
            <Download size={17} /> Download Official PDF
          </button>
          <button onClick={() => window.print()} className="px-6 py-3 rounded-full border border-[#0f2c59] flex items-center gap-2 text-[#0f2c59]">
            <Printer size={17} /> Print Preview
          </button>
        </div>
      </div>
    </div>
  );
};
