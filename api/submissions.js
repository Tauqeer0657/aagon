import supabase from './_supabase.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    // Verify staff for protected methods
    let user = null;
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '');
      const { data: { user: authUser }, error: authError } = await supabase.auth.getUser(token);
      if (!authError && authUser) user = authUser;
    }

    if (req.method === 'GET') {
      // Staff only - list submissions
      if (!user) return res.status(401).json({ error: 'Unauthorized - Staff login required' });
      
      const { data, error } = await supabase
        .from('submissions')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      // Public - create submission
      const formData = req.body;
      
      // Generate reference number
      const year = new Date().getFullYear();
      const random = Math.floor(1000 + Math.random() * 9000);
      const reference_number = `RN-${year}-${random}`;

      const { data, error } = await supabase
        .from('submissions')
        .insert({
          reference_number,
          submitter_type: formData.submitter_type || 'Self',
          guardian_name: formData.guardian_name || '',
          relation: formData.relation || '',
          mobile: formData.mobile || '',
          email: formData.email || '',
          locality: formData.locality || '',
          city: formData.city || '',
          data: formData, // full form data including preferences etc.
          status: 'Pending',
          notes: '',
          consent: formData.consent || false,
        })
        .select()
        .single();

      if (error) throw error;
      return res.status(201).json({ ...data, reference_number });
    }

    if (req.method === 'PUT') {
      // Staff only - update notes/status/consent
      if (!user) return res.status(401).json({ error: 'Unauthorized' });
      
      const { id, status, notes, consent } = req.body;
      
      const updateData = {};
      if (status !== undefined) updateData.status = status;
      if (notes !== undefined) updateData.notes = notes;
      if (consent !== undefined) updateData.consent = consent;

      const { data, error } = await supabase
        .from('submissions')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      if (!user) return res.status(401).json({ error: 'Unauthorized' });
      const { id } = req.body;
      const { error } = await supabase
        .from('submissions')
        .delete()
        .eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Submissions API error:', err);
    res.status(500).json({ error: err.message });
  }
}
