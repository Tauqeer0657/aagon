import React, { useState, useEffect } from 'react';
import { Submission, Enquiry, Match } from '../types';
import { PDFGenerator } from './PDFGenerator';
import { X, Download, Edit2, Users, Search, Plus, LogOut } from 'lucide-react';

interface StaffDashboardProps {
  onLogout: () => void;
  token: string;
}

export const StaffDashboard: React.FC<StaffDashboardProps> = ({ onLogout, token }) => {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [activeTab, setActiveTab] = useState<'profiles' | 'enquiries' | 'matches'>('profiles');
  const [selected, setSelected] = useState<Submission | null>(null);
  const [showPDF, setShowPDF] = useState(false);
  const [search, setSearch] = useState('');
  const [editingNotes, setEditingNotes] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      const [subsRes, enqRes, matchRes] = await Promise.all([
        fetch('/api/submissions', { headers }),
        fetch('/api/enquiries', { headers }),
        fetch('/api/matches', { headers })
      ]);

      if (subsRes.ok) setSubmissions(await subsRes.json());
      if (enqRes.ok) setEnquiries(await enqRes.json());
      if (matchRes.ok) setMatches(await matchRes.json());
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const filteredSubs = submissions.filter(s => 
    (s.reference_number + (s.data?.full_name || '') + s.city).toLowerCase().includes(search.toLowerCase())
  );

  const updateSubmission = async (id: string, updates: Partial<Submission>) => {
    const res = await fetch('/api/submissions', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ id, ...updates })
    });
    if (res.ok) {
      fetchData();
      if (selected && selected.id === id) {
        setSelected({ ...selected, ...updates } as Submission);
      }
    }
  };

  const createMatch = async (p1: string, p2: string) => {
    const res = await fetch('/api/matches', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ profile1_id: p1, profile2_id: p2, notes: 'Suggested by staff' })
    });
    if (res.ok) {
      alert('Match suggestion created successfully.');
      fetchData();
      setActiveTab('matches');
    }
  };

  const saveNotes = async () => {
    if (!editingId) return;
    await updateSubmission(editingId, { notes: editingNotes });
    setEditingId(null);
    setEditingNotes('');
  };

  return (
    <div className="fixed inset-0 bg-[#0a1f3d] z-[90] overflow-auto">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-[#0f2c59] text-white px-8 py-5 flex justify-between items-center sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className="font-serif text-2xl">Rishta Nawishta</div>
            <div className="text-[#c5a46e] text-sm tracking-widest pt-1">STAFF DASHBOARD</div>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="bg-white/10 px-4 py-1.5 rounded-full">Internal Use • Confidential</div>
            <button onClick={onLogout} className="flex items-center gap-2 hover:text-[#c5a46e]"><LogOut size={16}/> Sign Out</button>
          </div>
        </div>

        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="text-[#c5a46e] text-xs tracking-[3px] mb-1">PRIVATE MATCHMAKING SYSTEM</div>
              <div className="text-white text-4xl font-serif tracking-tight">Internal Operations</div>
            </div>
            <div className="text-right text-[#c5a46e]">
              {submissions.length} Profiles • {enquiries.length} Enquiries
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-6 border-b border-white/10">
            {[
              { id: 'profiles', label: 'Confidential Profiles', icon: Users },
              { id: 'enquiries', label: 'Enquiries', icon: Search },
              { id: 'matches', label: 'Suggested Matches', icon: Plus }
            ].map(tab => (
              <button 
                key={tab.id} 
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-6 py-3 text-sm flex items-center gap-2 font-medium border-b-2 transition ${activeTab === tab.id ? 'border-[#c5a46e] text-[#c5a46e]' : 'border-transparent text-white/60'}`}
              >
                <tab.icon size={16} /> {tab.label}
              </button>
            ))}
          </div>

          {/* Profiles Tab */}
          {activeTab === 'profiles' && (
            <div>
              <div className="flex gap-4 mb-6">
                <div className="flex-1 relative">
                  <input 
                    type="text" 
                    placeholder="Search by reference, name or city..." 
                    value={search} 
                    onChange={e => setSearch(e.target.value)}
                    className="w-full bg-white/5 text-white border border-white/20 pl-10 py-3 rounded-full text-sm placeholder:text-white/40" 
                  />
                  <Search className="absolute left-4 top-3.5 text-white/40" size={18} />
                </div>
                <button onClick={fetchData} className="px-6 py-3 bg-white/5 rounded-full text-sm">Refresh</button>
              </div>

              <div className="bg-white rounded-2xl overflow-hidden">
                <table className="w-full dashboard-table text-sm">
                  <thead>
                    <tr>
                      <th className="text-left px-6 py-4">Reference</th>
                      <th className="text-left px-4 py-4">Candidate</th>
                      <th className="text-left px-4 py-4">Submitted By</th>
                      <th className="text-left px-4 py-4">City</th>
                      <th className="px-4 py-4">Status</th>
                      <th className="px-4 py-4">Consent</th>
                      <th className="text-right px-6 py-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredSubs.length === 0 && (
                      <tr><td colSpan={7} className="text-center py-12 text-[#6b7280]">No profiles found.</td></tr>
                    )}
                    {filteredSubs.map(sub => (
                      <tr key={sub.id} className="hover:bg-[#f8f1e3]/60">
                        <td className="px-6 py-4 font-mono text-[#0f2c59] font-medium">{sub.reference_number}</td>
                        <td className="px-4 py-4">{sub.data?.full_name || '—'} <span className="text-xs text-[#6b7280]">({sub.data?.candidate_type})</span></td>
                        <td className="px-4 py-4 text-xs text-[#6b7280]">{sub.submitter_type}</td>
                        <td className="px-4 py-4">{sub.city}</td>
                        <td className="px-4 py-4">
                          <select 
                            value={sub.status} 
                            onChange={e => updateSubmission(sub.id, { status: e.target.value })}
                            className="bg-transparent border border-[#d4c3a3] text-xs px-3 py-1 rounded"
                          >
                            {['Pending', 'Reviewed', 'Shortlisted', 'Contacted', 'Matched', 'Closed'].map(s => <option key={s}>{s}</option>)}
                          </select>
                        </td>
                        <td className="px-4 py-4">
                          <button onClick={() => updateSubmission(sub.id, { consent: !sub.consent })} className={`text-xs px-3 py-px rounded-full ${sub.consent ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                            {sub.consent ? 'Given' : 'Pending'}
                          </button>
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <button onClick={() => { setSelected(sub); setEditingNotes(sub.notes || ''); }} className="text-[#0f2c59] hover:underline text-xs">VIEW + NOTES</button>
                          <button onClick={() => { setSelected(sub); setShowPDF(true); }} className="text-[#c5a46e] hover:underline text-xs">PDF</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Enquiries */}
          {activeTab === 'enquiries' && (
            <div className="bg-white rounded-2xl p-2">
              {enquiries.length === 0 ? <div className="p-12 text-center text-[#6b7280]">No enquiries yet.</div> : (
                <table className="w-full text-sm">
                  <thead><tr className="text-left text-xs uppercase tracking-widest text-[#6b7280] border-b"><th className="p-4">Date</th><th>Name</th><th>Contact</th><th>Message</th></tr></thead>
                  <tbody>
                    {enquiries.map(enq => (
                      <tr key={enq.id} className="border-b last:border-none">
                        <td className="p-4 text-xs text-[#6b7280]">{new Date(enq.created_at).toLocaleDateString()}</td>
                        <td className="p-4 font-medium">{enq.name}</td>
                        <td className="p-4 text-xs">{enq.phone} • {enq.email}</td>
                        <td className="p-4 text-[#374151] max-w-[420px]">{enq.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* Matches */}
          {activeTab === 'matches' && (
            <div>
              <div className="mb-4 text-white/60 text-sm">Suggested alliances between profiles. Staff can propose and track.</div>
              {matches.length === 0 ? <div className="text-white/60 py-8">No matches suggested yet. Use profile actions to create suggestions.</div> : (
                <div className="grid gap-4">
                  {matches.map(m => (
                    <div key={m.id} className="bg-white/5 border border-white/10 p-6 rounded-2xl text-white flex gap-8">
                      <div className="flex-1">
                        <div className="text-xs text-[#c5a46e]">PROFILE A</div>
                        <div>{m.profile1?.data?.full_name} ({m.profile1?.reference_number})</div>
                      </div>
                      <div className="flex-1">
                        <div className="text-xs text-[#c5a46e]">PROFILE B</div>
                        <div>{m.profile2?.data?.full_name} ({m.profile2?.reference_number})</div>
                      </div>
                      <div>
                        <div className="text-xs text-[#c5a46e]">STATUS</div>
                        <div className="font-medium">{m.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-8 text-white/60 text-sm">To suggest a match, open any profile and use the "Suggest Match" button in the detail view.</div>
            </div>
          )}
        </div>
      </div>

      {/* Profile Detail Sidebar / Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/60 z-[95] flex justify-end" onClick={() => setSelected(null)}>
          <div className="bg-white w-full max-w-lg h-full overflow-auto" onClick={e => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b px-6 py-5 flex justify-between items-center z-10">
              <div>
                <div className="font-mono text-[#c5a46e] text-sm">{selected.reference_number}</div>
                <div className="font-serif text-xl text-[#0f2c59]">{selected.data?.full_name}</div>
              </div>
              <button onClick={() => setSelected(null)}><X /></button>
            </div>

            <div className="p-6 space-y-7 text-sm">
              <div>
                <div className="text-xs uppercase tracking-widest text-[#c5a46e]">Status &amp; Consent</div>
                <div className="flex gap-3 mt-2">
                  <div className="bg-[#f8f1e3] px-4 py-1 rounded">{selected.status}</div>
                  <button onClick={() => updateSubmission(selected.id, { consent: !selected.consent })} className={`px-4 py-1 rounded text-xs ${selected.consent ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white'}`}>
                    {selected.consent ? "CONSENT GIVEN" : "MARK CONSENT GIVEN"}
                  </button>
                </div>
              </div>

              <div>
                <div className="font-medium text-[#0f2c59] mb-2">Staff Notes</div>
                {editingId === selected.id ? (
                  <div>
                    <textarea value={editingNotes} onChange={e => setEditingNotes(e.target.value)} rows={4} className="w-full elegant-input" />
                    <div className="flex gap-2 mt-2">
                      <button onClick={saveNotes} className="btn-primary text-xs px-5 py-2">Save Notes</button>
                      <button onClick={() => setEditingId(null)} className="text-xs">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div onClick={() => { setEditingId(selected.id); setEditingNotes(selected.notes || ''); }} className="cursor-pointer bg-[#f8f1e3] p-4 rounded min-h-[70px] text-[#374151]">
                    {selected.notes || <span className="text-[#9ca3af] italic">Click to add private staff notes...</span>}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t">
                <button onClick={() => { setShowPDF(true); }} className="w-full btn-gold flex justify-center gap-2 py-3">Generate &amp; Download PDF Profile</button>
              </div>

              {/* Quick match suggestion */}
              <div>
                <div className="text-xs uppercase tracking-widest text-[#c5a46e] mb-2">Suggest Match With</div>
                <select onChange={(e) => { if (e.target.value) createMatch(selected.id, e.target.value); e.target.value = ''; }} className="w-full elegant-input text-sm" defaultValue="">
                  <option value="">Select another profile...</option>
                  {submissions.filter(s => s.id !== selected.id).slice(0, 8).map(s => (
                    <option key={s.id} value={s.id}>{s.reference_number} — {s.data?.full_name}</option>
                  ))}
                </select>
              </div>

              <div className="text-xs text-[#6b7280] pt-4">All edits and notes are saved instantly to the confidential database.</div>
            </div>
          </div>
        </div>
      )}

      {showPDF && selected && (
        <PDFGenerator submission={selected} onClose={() => setShowPDF(false)} />
      )}
    </div>
  );
};
