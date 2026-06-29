import { qwen, QWEN_MODEL } from "./qwen"
import { getSupabaseAdmin } from "./supabase"

export async function generateEmbedding(text: string): Promise<number[]> {
  const { output } = await qwen.embed({
    model: QWEN_MODEL,
    input: text,
  })
  return output.embedding
}

export async function storePolicyEmbedding(policyId: number, content: string): Promise<void> {
  const embedding = await generateEmbedding(content)
  const supabase = getSupabaseAdmin()
  await supabase
    .from("policy_documents")
    .update({ embedding: JSON.stringify(embedding) })
    .eq("id", policyId)
}

export async function findRelevantPolicies(query: string, limit: number = 3): Promise<Array<{ id: number; title: string; content: string; similarity: number }>> {
  const embedding = await generateEmbedding(query)
  const supabase = getSupabaseAdmin()

  const { data, error } = await supabase.rpc("match_policies", {
    query_embedding: JSON.stringify(embedding),
    match_count: limit,
  })

  if (error) {
    // Fallback: return all policies if vector search fails
    const { data: all } = await supabase.from("policy_documents").select("id, title, content")
    return (all || []).map((p) => ({ ...p, similarity: 0 }))
  }

  return (data || []) as Array<{ id: number; title: string; content: string; similarity: number }>
}
