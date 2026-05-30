import supabase from './_supabase.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    let user = null;
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '');
      const { data: { user: authUser }, error: authError } = await supabase.auth.getUser(token);
      if (!authError && authUser) user = authUser;
    }

    if (req.method === 'GET') {
      if (!user) return res.status(401).json({ error: 'Unauthorized' });
      const { data, error } = await supabase
        .from('matches')
        .select('*, profile1:submissions!profile1_id(*), profile2:submissions!profile2_id(*)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      if (!user) return res.status(401).json({ error: 'Unauthorized' });
      const { profile1_id, profile2_id, notes } = req.body;
      const { data, error } = await supabase
        .from('matches')
        .insert({
          profile1_id,
          profile2_id,
          notes: notes || '',
          status: 'Suggested',
        })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      if (!user) return res.status(401).json({ error: 'Unauthorized' });
      const { id, status, notes } = req.body;
      const update = {};
      if (status) update.status = status;
      if (notes !== undefined) update.notes = notes;
      
      const { data, error } = await supabase
        .from('matches')
        .update(update)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Matches API error:', err);
    res.status(500).json({ error: err.message });
  }
}
