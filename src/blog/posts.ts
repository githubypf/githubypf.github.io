const files = import.meta.glob('../posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>
export const posts = Object.entries(files)
  .map(([file, text]) => {
    const [title, ...body] = text.trim().split(/\r?\n/)
    return {
      text,
      slug: encodeURIComponent(file.split('/').pop()!.slice(0, -3)),
      title: title.replace(/^#\s*/, ''),
      date: file.split('/').pop()!.slice(0, 10),
      body: body.join('\n').trim(),
    }
  })
  .sort((a, b) => b.date.localeCompare(a.date))
