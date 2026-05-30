import supabase from './_supabase.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    // For PUT require staff auth
    let user = null;
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '');
      const { data: { user: authUser }, error: authError } = await supabase.auth.getUser(token);
      if (!authError && authUser) user = authUser;
    }

    if (req.method === 'GET') {
      // Public - get all config
      const { data, error } = await supabase
        .from('cms_config')
        .select('*');
      if (error) throw error;

      // Convert to key-value object
      const config = {};
      data.forEach(item => {
        config[item.key] = item.value;
      });
      return res.status(200).json(config);
    }

    if (req.method === 'PUT') {
      // Staff only - update a config key
      if (!user) return res.status(401).json({ error: 'Unauthorized - Staff access required' });
      
      const { key, value } = req.body;
      if (!key) return res.status(400).json({ error: 'Key required' });

      // Upsert
      const { data, error } = await supabase
        .from('cms_config')
        .upsert({ key, value }, { onConflict: 'key' })
        .select()
        .single();

      if (error) throw error;
      return res.status(200).json({ success: true, key, value: data.value });
    }

    if (req.method === 'POST') {
      // Batch update multiple keys - staff
      if (!user) return res.status(401).json({ error: 'Unauthorized' });
      const updates = req.body; // { key1: val1, key2: val2 }

      const promises = Object.entries(updates).map(([key, value]) =>
        supabase.from('cms_config').upsert({ key, value }, { onConflict: 'key' })
      );
      await Promise.all(promises);

      return res.status(200).json({ success: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('CMS API error:', err);
    res.status(500).json({ error: err.message });
  }
}
