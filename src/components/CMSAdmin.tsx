import React, { useState } from 'react';
import { useCMS } from '../context/CMSContext';
import { X, Save, RefreshCw } from 'lucide-react';

interface CMSAdminProps {
  onClose: () => void;
}

export const CMSAdmin: React.FC<CMSAdminProps> = ({ onClose }) => {
  const { config, updateConfig, updateMultiple, refreshConfig } = useCMS();
  const [activeTab, setActiveTab] = useState<'general' | 'hero' | 'privacy' | 'how' | 'form' | 'faq' | 'contact' | 'testimonials'>('general');
  const [saving, setSaving] = useState(false);
  const [localConfig, setLocalConfig] = useState(config);

  const handleSave = async (key: string, value: any) => {
    setSaving(true);
    try {
      await updateConfig(key, value);
    } catch (e) {
      alert('Failed to save. Please ensure you are logged in as staff.');
    }
    setSaving(false);
  };

  const saveAll = async () => {
    setSaving(true);
    try {
      await updateMultiple(localConfig);
      alert('All changes saved successfully.');
    } catch {
      alert('Save failed');
    }
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-6xl rounded-3xl overflow-hidden shadow-xl max-h-[92vh] flex flex-col">
        <div className="px-8 py-5 border-b flex items-center justify-between bg-[#0f2c59] text-white">
          <div>
            <div className="font-serif text-xl">Content Management System</div>
            <div className="text-[#c5a46e] text-xs">Edit all text, form fields, FAQs &amp; contact details</div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={refreshConfig} className="text-xs flex items-center gap-1 px-3 py-1.5 border border-white/30 rounded"><RefreshCw size={14} /> Refresh</button>
            <button onClick={saveAll} disabled={saving} className="btn-gold text-[#0f2c59] px-7 flex items-center gap-2 text-sm"><Save size={16} /> Save All Changes</button>
            <button onClick={onClose} className="p-1"><X /></button>
          </div>
        </div>

        <div className="flex border-b bg-[#f8f1e3]">
          {['general', 'hero', 'privacy', 'how', 'form', 'faq', 'contact', 'testimonials'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab as any)} className={`px-6 py-3 text-sm capitalize border-b-2 ${activeTab === tab ? 'border-[#0f2c59] text-[#0f2c59] font-medium' : 'border-transparent text-[#6b7280]'}`}>
              {tab === 'how' ? 'How It Works' : tab === 'faq' ? 'FAQs' : tab}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-auto p-8 text-sm bg-white">
          {/* GENERAL */}
          {activeTab === 'general' && (
            <div className="max-w-xl space-y-6">
              <div>
                <label className="block font-medium mb-1">Site Name</label>
                <input value={localConfig.siteName || ''} onChange={e => setLocalConfig({ ...localConfig, siteName: e.target.value })} className="elegant-input w-full" />
                <button onClick={() => handleSave('siteName', localConfig.siteName)} className="mt-2 text-xs text-[#c5a46e]">Save</button>
              </div>
              <div>
                <label className="block font-medium mb-1">Tagline</label>
                <input value={localConfig.tagline || ''} onChange={e => setLocalConfig({ ...localConfig, tagline: e.target.value })} className="elegant-input w-full" />
                <button onClick={() => handleSave('tagline', localConfig.tagline)} className="mt-2 text-xs text-[#c5a46e]">Save</button>
              </div>
              <div>
                <label>Optional Line</label>
                <input value={localConfig.optionalLine || ''} onChange={e => setLocalConfig({ ...localConfig, optionalLine: e.target.value })} className="elegant-input w-full" />
                <button onClick={() => handleSave('optionalLine', localConfig.optionalLine)} className="mt-2 text-xs text-[#c5a46e]">Save</button>
              </div>
              <div>
                <label>Footer Privacy Statement</label>
                <textarea value={localConfig.footerPrivacy || ''} onChange={e => setLocalConfig({ ...localConfig, footerPrivacy: e.target.value })} rows={3} className="elegant-input w-full" />
                <button onClick={() => handleSave('footerPrivacy', localConfig.footerPrivacy)} className="mt-2 text-xs text-[#c5a46e]">Save</button>
              </div>
            </div>
          )}

          {/* HERO */}
          {activeTab === 'hero' && (
            <div className="max-w-2xl">
              <label>Hero Headline</label>
              <input value={localConfig.heroHeadline || ''} onChange={e => setLocalConfig({ ...localConfig, heroHeadline: e.target.value })} className="elegant-input w-full mb-4" />
              <label>Hero Description</label>
              <textarea value={localConfig.heroText || ''} onChange={e => setLocalConfig({ ...localConfig, heroText: e.target.value })} rows={4} className="elegant-input w-full mb-4" />
              <button onClick={() => handleSave('heroHeadline', localConfig.heroHeadline)} className="mr-3 text-xs text-[#c5a46e]">Save Headline</button>
              <button onClick={() => handleSave('heroText', localConfig.heroText)} className="text-xs text-[#c5a46e]">Save Description</button>
            </div>
          )}

          {/* PRIVACY CARDS - Editable list */}
          {activeTab === 'privacy' && (
            <div>
              <div className="text-xs mb-3 text-[#6b7280]">Edit the four privacy promise cards. Changes reflect instantly on site.</div>
              {(localConfig.privacyCards || []).map((card: any, idx: number) => (
                <div key={idx} className="mb-5 border rounded-xl p-4">
                  <input value={card.title} onChange={e => {
                    const newCards = [...(localConfig.privacyCards || [])];
                    newCards[idx].title = e.target.value;
                    setLocalConfig({ ...localConfig, privacyCards: newCards });
                  }} className="font-medium elegant-input mb-2 w-full" />
                  <textarea value={card.desc} onChange={e => {
                    const newCards = [...(localConfig.privacyCards || [])];
                    newCards[idx].desc = e.target.value;
                    setLocalConfig({ ...localConfig, privacyCards: newCards });
                  }} rows={2} className="elegant-input w-full" />
                </div>
              ))}
              <button onClick={() => handleSave('privacyCards', localConfig.privacyCards)} className="btn-gold text-xs">Save Privacy Cards</button>
            </div>
          )}

          {/* HOW IT WORKS */}
          {activeTab === 'how' && (
            <div>
              {(localConfig.howSteps || []).map((step: any, idx: number) => (
                <div key={idx} className="mb-6 border rounded-2xl p-5">
                  <div className="font-medium mb-1">Step {step.number}</div>
                  <input value={step.title} onChange={e => {
                    const newSteps = [...(localConfig.howSteps || [])];
                    newSteps[idx].title = e.target.value;
                    setLocalConfig({ ...localConfig, howSteps: newSteps });
                  }} className="elegant-input w-full mb-2" />
                  <textarea value={step.desc} onChange={e => {
                    const newSteps = [...(localConfig.howSteps || [])];
                    newSteps[idx].desc = e.target.value;
                    setLocalConfig({ ...localConfig, howSteps: newSteps });
                  }} rows={2} className="elegant-input w-full" />
                </div>
              ))}
              <button onClick={() => handleSave('howSteps', localConfig.howSteps)} className="btn-gold">Save How It Works</button>
            </div>
          )}

          {/* FORM CONFIG - Editable fields */}
          {activeTab === 'form' && (
            <div className="text-sm">
              <div className="mb-4 text-[#6b7280]">Form fields are fully editable. Change labels, add/remove options, toggle required. All reflected in the live form.</div>
              {(localConfig.formConfig?.steps || []).map((step: any, sIdx: number) => (
                <div key={sIdx} className="mb-8 border-l-4 border-[#c5a46e] pl-5">
                  <div className="font-semibold text-[#0f2c59] mb-3">Step {step.step}: {step.title}</div>
                  {step.fields.map((field: any, fIdx: number) => (
                    <div key={fIdx} className="grid grid-cols-5 gap-3 mb-4 items-end text-xs">
                      <div className="col-span-2">
                        <label className="block mb-px text-[#6b7280]">Label</label>
                        <input value={field.label} onChange={e => {
                          const newConfig = JSON.parse(JSON.stringify(localConfig.formConfig));
                          newConfig.steps[sIdx].fields[fIdx].label = e.target.value;
                          setLocalConfig({ ...localConfig, formConfig: newConfig });
                        }} className="elegant-input w-full py-1 text-sm" />
                      </div>
                      <div>
                        <label className="block mb-px text-[#6b7280]">Type</label>
                        <input value={field.type} className="elegant-input w-full py-1" disabled />
                      </div>
                      <div>
                        <label className="block mb-px text-[#6b7280]">Required</label>
                        <input type="checkbox" checked={!!field.required} onChange={e => {
                          const newConfig = JSON.parse(JSON.stringify(localConfig.formConfig));
                          newConfig.steps[sIdx].fields[fIdx].required = e.target.checked;
                          setLocalConfig({ ...localConfig, formConfig: newConfig });
                        }} />
                      </div>
                      <button onClick={() => handleSave('formConfig', localConfig.formConfig)} className="text-[#c5a46e] text-xs">Save Form</button>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {/* FAQ */}
          {activeTab === 'faq' && (
            <div>
              {(localConfig.faqs || []).map((faq: any, idx: number) => (
                <div key={idx} className="mb-4 border rounded-xl p-5">
                  <input value={faq.q} onChange={e => {
                    const newFaqs = [...(localConfig.faqs || [])];
                    newFaqs[idx].q = e.target.value;
                    setLocalConfig({ ...localConfig, faqs: newFaqs });
                  }} className="font-medium w-full elegant-input mb-2" />
                  <textarea value={faq.a} onChange={e => {
                    const newFaqs = [...(localConfig.faqs || [])];
                    newFaqs[idx].a = e.target.value;
                    setLocalConfig({ ...localConfig, faqs: newFaqs });
                  }} rows={2} className="w-full elegant-input" />
                </div>
              ))}
              <button onClick={() => handleSave('faqs', localConfig.faqs)} className="btn-gold">Save FAQs</button>
            </div>
          )}

          {/* CONTACT */}
          {activeTab === 'contact' && (
            <div className="max-w-md space-y-4">
              {Object.keys(localConfig.contact || {}).map(k => (
                <div key={k}>
                  <label className="capitalize text-xs block mb-1">{k}</label>
                  <input value={(localConfig.contact as any)[k]} onChange={e => {
                    const newContact = { ...(localConfig.contact || {}), [k]: e.target.value };
                    setLocalConfig({ ...localConfig, contact: newContact as any });
                  }} className="elegant-input w-full" />
                </div>
              ))}
              <button onClick={() => handleSave('contact', (localConfig.contact || {}) as any)} className="btn-gold">Save Contact Details</button>
            </div>
          )}

          {/* TESTIMONIALS */}
          {activeTab === 'testimonials' && (
            <div>
              {(localConfig.testimonials || []).map((t: any, idx: number) => (
                <div key={idx} className="mb-4 border p-5 rounded-2xl">
                  <input value={t.name} onChange={e => {
                    const nt = [...(localConfig.testimonials || [])];
                    nt[idx].name = e.target.value; setLocalConfig({...localConfig, testimonials: nt});
                  }} className="elegant-input w-full mb-2" placeholder="Name" />
                  <input value={t.relation} onChange={e => {
                    const nt = [...(localConfig.testimonials || [])];
                    nt[idx].relation = e.target.value; setLocalConfig({...localConfig, testimonials: nt});
                  }} className="elegant-input w-full mb-2" placeholder="Relation" />
                  <textarea value={t.quote} onChange={e => {
                    const nt = [...(localConfig.testimonials || [])];
                    nt[idx].quote = e.target.value; setLocalConfig({...localConfig, testimonials: nt});
                  }} rows={2} className="elegant-input w-full" />
                </div>
              ))}
              <button onClick={() => handleSave('testimonials', localConfig.testimonials)} className="btn-gold">Save Testimonials</button>
            </div>
          )}
        </div>

        <div className="px-8 py-4 bg-[#f8f1e3] text-xs text-[#6b7280] flex justify-between items-center">
          <div>Changes made here update the live website immediately for all visitors.</div>
          <div>Staff only • All edits logged to database</div>
        </div>
      </div>
    </div>
  );
};
