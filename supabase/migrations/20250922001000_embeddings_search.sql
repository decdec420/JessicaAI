-- enable pgvector (usually already on)
create extension if not exists vector;

-- Similarity search for cognitive_memories (cosine)
create or replace function public.match_cognitive_memories(
  p_user_id uuid,
  p_query_embedding vector(1536),
  p_match_threshold double precision default 0.0,
  p_match_count int default 5
) returns table (
  id uuid,
  content text,
  similarity double precision,
  created_at timestamptz
) language sql stable as $$
  select m.id,
         m.content,
         1 - (m.embedding <=> p_query_embedding) as similarity,
         m.created_at
  from public.cognitive_memories m
  where m.user_id = p_user_id
    and m.embedding is not null
    and (1 - (m.embedding <=> p_query_embedding)) >= p_match_threshold
  order by m.embedding <=> p_query_embedding asc
  limit p_match_count
$$;

-- expose via PostgREST
grant execute on function public.match_cognitive_memories(uuid, vector(1536), double precision, int) to anon, authenticated, service_role;

-- helpful index (you already have one; safe if duplicate)
create index if not exists cm_embedding_hnsw_cos
  on public.cognitive_memories using hnsw (embedding vector_cosine_ops);
