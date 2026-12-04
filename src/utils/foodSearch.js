// Food name search through the food-search edge function (USDA FDC proxy).
// Shared by the client's add-food form (Log) and the coach's suggested-meal
// modal. Each caller keeps its own debounce and stale-response guard; this is
// only the call. Throws on a network or HTTP failure so a caller can show an
// error state; resolves to the result list (possibly empty) otherwise.
// Results are per 100 g: { name, calories, protein, carbs, fat }.
export async function searchFoods(supabase, q) {
  const { data: { session } } = await supabase.auth.getSession()
  const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/food-search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify({ q }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data?.error || `food-search ${res.status}`)
  return Array.isArray(data.foods) ? data.foods : []
}
