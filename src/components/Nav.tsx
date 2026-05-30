import React from 'react';
import { useCMS } from '../context/CMSContext';
import { Menu, X, Phone, Users } from 'lucide-react';

interface NavProps {
  onOpenSubmit: () => void;
  onOpenStaff: () => void;
}

export const Nav: React.FC<NavProps> = ({ onOpenSubmit, onOpenStaff }) => {
  const { config } = useCMS();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navLinks = [
    { label: 'How It Works', href: '#how' },
    { label: 'Privacy Promise', href: '#privacy' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#d4c3a3]">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#0f2c59] flex items-center justify-center">
            <span className="text-[#c5a46e] text-xl font-serif tracking-widest">RN</span>
          </div>
          <div>
            <div className="font-serif text-2xl tracking-tight text-[#0f2c59]">{config.siteName || "Rishta Nawishta"}</div>
            <div className="text-[10px] text-[#c5a46e] -mt-1 tracking-[2px] font-medium">BOND AND BEYOND</div>
          </div>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-9 text-sm font-medium">
          {navLinks.map(link => (
            <a key={link.label} href={link.href} className="text-[#1f2937] hover:text-[#0f2c59] transition-colors">
              {link.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={onOpenSubmit}
            className="btn-primary hidden md:flex text-sm px-6 py-2.5"
          >
            Submit Confidential Profile
          </button>
          
          <button 
            onClick={onOpenStaff}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#0f2c59] text-[#0f2c59] hover:bg-[#0f2c59] hover:text-white transition text-sm font-medium"
          >
            <Users size={16} /> Staff Portal
          </button>

          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2">
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t bg-white px-6 py-6 flex flex-col gap-4 text-sm">
          {navLinks.map(link => (
            <a key={link.label} href={link.href} onClick={() => setMobileOpen(false)} className="py-2 text-[#1f2937]">
              {link.label}
            </a>
          ))}
          <button onClick={() => { onOpenSubmit(); setMobileOpen(false); }} className="btn-primary mt-2">Submit Profile</button>
          <button onClick={() => { onOpenStaff(); setMobileOpen(false); }} className="btn-outline">Staff Portal</button>
        </div>
      )}
    </nav>
  );
};
