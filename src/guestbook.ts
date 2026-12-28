// Only a Supabase publishable key is used in the client.
const endpoint = 'https://momsignpbiwuhfcdzfev.supabase.co/rest/v1/rpc/'
const publishable = 'sb_publishable_cqW8YEqWbK1rMmMxmPc5AA_p70jaeaT'
const storageKey = 'ypf.guestbook.visitor'
export type Letter = {
  id: string
  nickname: string
  message: string
  paper: number
  created_at: string
  edited_at: string | null
  owned: boolean
}
export type Page = { total: number; items: Letter[] }
export type Draft = Pick<Letter, 'nickname' | 'message' | 'paper'>
function identity(required: boolean) {
  try {
    const key = localStorage.getItem(storageKey)
    if (
      key &&
      /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[\da-f]{4}-[\da-f]{12}$/i.test(key)
    )
      return key
    if (required) {
      const id = crypto.randomUUID()
      localStorage.setItem(storageKey, id)
      if (localStorage.getItem(storageKey) === id) return id
    }
  } catch {
    /* Reading does not require persistent browser storage. */
  }
  if (required)
    throw new Error('浏览器无法保存编辑凭据。请允许本站使用本地存储后再试。')
  return null
}
const messages: Record<string, string> = {
  slow_down: '留言有点密，稍等十秒再试试吧。',
  invalid_letter: '请填写昵称和留言，昵称最多 20 字，留言最多 500 字。',
  not_yours: '这条留言已删除，或当前浏览器没有修改权限。请刷新后查看。',
}
async function rpc<T>(
  name: 'guestbook_list' | 'guestbook_write',
  params: object,
): Promise<T> {
  const visitor = identity(name === 'guestbook_write')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15000)
  try {
    const response = await fetch(endpoint + name, {
      method: 'POST',
      headers: { apikey: publishable, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...params, visitor }),
      signal: controller.signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    })
    const data = await response.json()
    if (!response.ok)
      throw new Error(
        messages[data?.message] || '暂时无法访问留言簿，请稍后重试。',
      )
    return data
  } catch (e) {
    if (e instanceof TypeError || controller.signal.aborted)
      throw new Error(
        name === 'guestbook_list'
          ? '暂时没能读到留言，请检查网络再试。'
          : '没能确认操作结果，请刷新留言簿后再试。',
      )
    throw e
  } finally {
    clearTimeout(timer)
  }
}
export function readLetters(term: string, mine: boolean, page: number) {
  return rpc<Page>('guestbook_list', { term, mine, page_no: page })
}
export function writeLetter(
  operation: 'create' | 'edit' | 'delete',
  id: string | null,
  draft?: Draft,
) {
  return rpc<string>('guestbook_write', {
    operation,
    entry_id: id,
    author_name: draft?.nickname.trim() ?? null,
    content: draft?.message.trim() ?? null,
    tone: draft?.paper ?? null,
  })
}
