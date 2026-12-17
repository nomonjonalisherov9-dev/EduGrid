import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes('your-project-id') &&
  !supabaseAnonKey.includes('your-public-anon-key');

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
      },
    })
  : null;

/**
 * Helper to ensure Supabase is ready before executing queries.
 */
function requireClient() {
  if (!supabase) {
    throw new Error('SUPABASE_NOT_CONFIGURED');
  }
  return supabase;
}

// ============================================================
// CATEGORIES API
// ============================================================

export async function fetchCategories() {
  const client = requireClient();
  const { data, error } = await client
    .from('categories')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function createCategory(payload) {
  const client = requireClient();
  const { data, error } = await client
    .from('categories')
    .insert([payload])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateCategory(id, payload) {
  const client = requireClient();
  const { data, error } = await client
    .from('categories')
    .update(payload)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteCategory(id) {
  const client = requireClient();
  const { error } = await client.from('categories').delete().eq('id', id);
  if (error) throw error;
}

// ============================================================
// QUESTIONS API
// ============================================================

export async function fetchQuestions() {
  const client = requireClient();
  const { data, error } = await client
    .from('questions')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createQuestion(payload) {
  const client = requireClient();
  const { data, error } = await client
    .from('questions')
    .insert([payload])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function createQuestionsBatch(items) {
  const client = requireClient();
  const { data, error } = await client
    .from('questions')
    .insert(items)
    .select();
  if (error) throw error;
  return data || [];
}

export async function updateQuestion(id, payload) {
  const client = requireClient();
  const { data, error } = await client
    .from('questions')
    .update(payload)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteQuestion(id) {
  const client = requireClient();
  const { error } = await client.from('questions').delete().eq('id', id);
  if (error) throw error;
}

export async function deleteQuestionsBatch(ids) {
  const client = requireClient();
  const { error } = await client.from('questions').delete().in('id', ids);
  if (error) throw error;
}

// ============================================================
// TEST SETS API
// ============================================================

export async function fetchTestSets() {
  const client = requireClient();
  const { data, error } = await client
    .from('test_sets')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createTestSet(payload) {
  const client = requireClient();
  const { data, error } = await client
    .from('test_sets')
    .insert([payload])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteTestSet(id) {
  const client = requireClient();
  const { error } = await client.from('test_sets').delete().eq('id', id);
  if (error) throw error;
}
