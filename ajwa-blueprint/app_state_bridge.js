// جسر بيانات: يستخدم Supabase إذا تم تمرير عميل خارجي، وإلا يعتمد على localStorage بدون بيانات وهمية
export function createAjwaStore(supabaseClient = null) {
  const localKey = 'ajwa_council_v1';
  const readLocal = () => {
    try { return JSON.parse(localStorage.getItem(localKey) || '{"events":[],"talents":[],"registrations":[]}'); }
    catch { return { events: [], talents: [], registrations: [] }; }
  };
  const writeLocal = (data) => localStorage.setItem(localKey, JSON.stringify(data));

  return {
    async listEvents() {
      if (supabaseClient) {
        const { data, error } = await supabaseClient.from('events').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        return data;
      }
      return readLocal().events;
    },
    async addEvent(evt) {
      if (supabaseClient) {
        const { data, error } = await supabaseClient.from('events').insert(evt).select().single();
        if (error) throw error;
        return data;
      }
      const state = readLocal();
      const item = { id: crypto.randomUUID(), created_at: new Date().toISOString(), ...evt };
      state.events.unshift(item);
      writeLocal(state);
      return item;
    }
  };
}
