import React, { useState } from 'react';
import { useCMS } from '../context/CMSContext';
import { FormData } from '../types';
import { X, ArrowLeft, ArrowRight, Check, Loader2 } from 'lucide-react';

interface MultiStepFormProps {
  onClose: () => void;
  onSuccess: (ref: string) => void;
}

export const MultiStepForm: React.FC<MultiStepFormProps> = ({ onClose, onSuccess }) => {
  const { config } = useCMS();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({});
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const formConfig = config.formConfig || { steps: [] };
  const steps = formConfig.steps || [];
  const totalSteps = steps.length;
  const currentStepData = steps.find(s => s.step === currentStep) || steps[0];

  const updateField = (name: string, value: any) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      const newErrors = { ...errors };
      delete newErrors[name];
      setErrors(newErrors);
    }
  };

  const validateStep = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!currentStepData) return true;

    currentStepData.fields.forEach(field => {
      if (field.required) {
        const val = formData[field.name as keyof FormData];
        if (!val || (typeof val === 'boolean' && val === false)) {
          newErrors[field.name] = `${field.label} is required`;
        }
      }
    });

    // Special validation for step 9 consent checkboxes
    if (currentStep === 9) {
      if (!formData.consent_checkbox1) newErrors.consent_checkbox1 = 'You must confirm this';
      if (!formData.consent_checkbox2) newErrors.consent_checkbox2 = 'You must allow staff contact';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep()) {
      if (currentStep < totalSteps) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;

    setSubmitting(true);
    try {
      // Compile looking_for object
      const lookingFor: any = {};
      Object.keys(formData).forEach(key => {
        if (key.startsWith('looking_')) {
          lookingFor[key.replace('looking_', '')] = formData[key as keyof FormData];
        }
      });

      const finalData = {
        ...formData,
        looking_for: lookingFor,
        submitted_at: new Date().toISOString()
      };

      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(finalData)
      });

      if (!res.ok) throw new Error('Submission failed');

      const result = await res.json();
      onSuccess(result.reference_number);
      onClose();
    } catch (err) {
      alert('There was an error submitting your profile. Please try again or contact us on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderField = (field: any) => {
    const value = formData[field.name as keyof FormData] ?? (field.type === 'checkbox' ? false : '');
    const hasError = errors[field.name];

    if (field.type === 'select') {
      return (
        <div key={field.name}>
          <label className="block text-sm font-medium text-[#1f2937] mb-1.5">{field.label} {field.required && <span className="text-red-600">*</span>}</label>
          <select 
            value={value as string} 
            onChange={(e) => updateField(field.name, e.target.value)}
            className={`elegant-input w-full ${hasError ? 'border-red-400' : ''}`}
          >
            <option value="">Select...</option>
            {field.options?.map((opt: string) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
          {hasError && <p className="text-red-600 text-xs mt-1">{hasError}</p>}
          {field.help && <p className="text-xs text-[#6b7280] mt-1">{field.help}</p>}
        </div>
      );
    }

    if (field.type === 'checkbox') {
      return (
        <div key={field.name} className="flex items-start gap-3 pt-2">
          <input 
            type="checkbox" 
            checked={!!value}
            onChange={(e) => updateField(field.name, e.target.checked)}
            className="mt-1 w-4 h-4 accent-[#0f2c59]"
          />
          <label className="text-sm text-[#374151] leading-snug cursor-pointer">{field.label} {field.required && <span className="text-red-600">*</span>}</label>
          {hasError && <p className="text-red-600 text-xs mt-1">{hasError}</p>}
        </div>
      );
    }

    if (field.type === 'textarea') {
      return (
        <div key={field.name}>
          <label className="block text-sm font-medium text-[#1f2937] mb-1.5">{field.label} {field.required && <span className="text-red-600">*</span>}</label>
          <textarea 
            value={value as string} 
            onChange={(e) => updateField(field.name, e.target.value)}
            placeholder={field.placeholder}
            rows={4}
            className={`elegant-input w-full resize-y min-h-[100px] ${hasError ? 'border-red-400' : ''}`}
          />
          {hasError && <p className="text-red-600 text-xs mt-1">{hasError}</p>}
          {field.help && <p className="text-xs text-[#6b7280] mt-1">{field.help}</p>}
        </div>
      );
    }

    return (
      <div key={field.name}>
        <label className="block text-sm font-medium text-[#1f2937] mb-1.5">{field.label} {field.required && <span className="text-red-600">*</span>}</label>
        <input 
          type={field.type} 
          value={value as string} 
          onChange={(e) => updateField(field.name, e.target.value)}
          placeholder={field.placeholder}
          className={`elegant-input w-full ${hasError ? 'border-red-400' : ''}`}
        />
        {hasError && <p className="text-red-600 text-xs mt-1">{hasError}</p>}
        {field.help && <p className="text-xs text-[#6b7280] mt-1">{field.help}</p>}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-[70] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl max-h-[95vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#0f2c59] px-8 py-5 flex items-center justify-between text-white">
          <div>
            <div className="font-serif text-xl">Confidential Profile Submission</div>
            <div className="text-[#c5a46e] text-sm">Rishta Nawishta • Step {currentStep} of {totalSteps}</div>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white p-1"><X size={22} /></button>
        </div>

        {/* Progress */}
        <div className="px-8 pt-6 pb-2 bg-[#f8f1e3]">
          <div className="flex gap-2">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div key={i} className={`h-1 flex-1 rounded ${i + 1 <= currentStep ? 'bg-[#c5a46e]' : 'bg-[#d4c3a3]'}`} />
            ))}
          </div>
          <div className="flex justify-between text-xs mt-1.5 text-[#6b7280]">
            <div>Submitter</div>
            <div>Profile</div>
            <div>Looking For</div>
            <div>Consent</div>
          </div>
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto px-8 py-8 bg-white">
          <div className="mb-8">
            <div className="uppercase tracking-[2px] text-xs text-[#c5a46e] font-medium mb-1">STEP {currentStep}</div>
            <h3 className="text-3xl font-serif text-[#0f2c59]">{currentStepData?.title}</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
            {currentStepData?.fields.map((field: any) => renderField(field))}
          </div>

          {/* Special note on last step */}
          {currentStep === 9 && (
            <div className="mt-8 p-5 bg-[#f8f1e3] rounded-xl text-sm text-[#374151]">
              <strong>Important:</strong> By submitting, you confirm that all information is accurate. Your profile remains strictly confidential and will only be used for internal staff review and matchmaking with your consent.
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="border-t px-8 py-5 bg-[#f8f1e3] flex items-center justify-between">
          <button 
            onClick={prevStep} 
            disabled={currentStep === 1}
            className="flex items-center gap-2 text-[#0f2c59] disabled:opacity-40 font-medium px-5 py-2.5"
          >
            <ArrowLeft size={18} /> Previous
          </button>

          {currentStep < totalSteps ? (
            <button onClick={nextStep} className="btn-gold px-8 flex items-center gap-2">
              Continue <ArrowRight size={18} />
            </button>
          ) : (
            <button 
              onClick={handleSubmit} 
              disabled={submitting}
              className="btn-primary px-10 flex items-center gap-3 disabled:opacity-70"
            >
              {submitting ? <><Loader2 className="animate-spin" size={18} /> Submitting...</> : <>Submit Confidential Profile <Check size={18} /></>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
