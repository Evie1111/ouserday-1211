/* 데이터 접근 계층: 화면(index.html, board.html)은 이 파일의 함수만 사용합니다.
   올리고 등 다른 저장소로 옮길 때는 이 파일만 바꾸면 됩니다. */
(function () {
  const sb = window.supabase.createClient(window.OUD.url, window.OUD.key);
  window.OUDData = {
    async list(order) {   // order: 'asc' | 'desc'
      const { data, error } = await sb.from('posts').select('*').order('created_at', { ascending: order === 'asc' }).limit(1000);
      return error ? null : data;
    },
    async add(row) {      // { nickname, role, kind, topic, stage, body }
      const { error } = await sb.from('posts').insert(row);
      return !error;
    },
    async like(id, on) {  // 공감 +1 / -1, 반영된 공감 수 반환
      const { data } = await sb.rpc('like_post', { p_id: id, p_delta: on ? 1 : -1 });
      return typeof data === 'number' ? data : null;
    },
    async attach(noteId, gominId, key) { const { error } = await sb.rpc('attach_note', { p_note: noteId, p_gomin: gominId, p_key: key }); return error ? error.message : null; },
    async hide(id, key) { const { error } = await sb.rpc('hide_post', { p_id: id, p_key: key }); return error ? error.message : null; },
    async reset(key) { const { error } = await sb.rpc('reset_posts', { p_key: key }); return error ? error.message : null; },
    subscribe(onChange) { sb.channel('posts-' + Math.random().toString(36).slice(2)).on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => onChange()).subscribe(); }
  };
})();
