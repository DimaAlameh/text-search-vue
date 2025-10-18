import { ref, watch, onMounted, onBeforeUnmount, computed } from 'vue'

export default {
  setup() {
    const ARTICLES = [
      { id: 1, title: 'Understanding CSS Grid Template vs Grid Auto', date: 'Oct 09, 2018', excerpt: 'With the new properties in CSS Grid Layout, a common confusion is the difference between grid-template-* and grid-auto-* properties.' },
      { id: 2, title: 'Recreating the GitHub Contribution Graph with CSS Grid', date: 'Nov 27, 2018', excerpt: 'We use CSS Grid to place tiny squares on a calendar-like layout, and we learn about repeat(), auto-fit, and minmax().' },
      { id: 3, title: 'A Practical Guide to Accessible Forms', date: 'Jan 13, 2020', excerpt: 'Build inclusive forms with proper labels, aria-describedby, helpful errors, and keyboard-friendly interactions.' },
      { id: 4, title: 'Vue 3 Composition API – From Options to Functions', date: 'Mar 21, 2021', excerpt: 'We refactor an app from the Options API to the Composition API and compare reactivity and code organization.' },
      { id: 5, title: "React Hooks Patterns You’ll Actually Use", date: 'Aug 04, 2022', excerpt: 'Real-world patterns for useState, useEffect, and custom hooks. Clean-up, memoization, and avoiding stale closures.' },
      { id: 6, title: 'TypeScript for JavaScript Developers', date: 'May 05, 2023', excerpt: 'Interfaces vs types, generics, narrowing, and how to gradually adopt TypeScript in an existing codebase.' },
      { id: 7, title: 'Fetching Data like a Pro: REST, GraphQL, SWR', date: 'Sep 19, 2023', excerpt: 'From window.fetch to React Query and SWR – strategies for caching, revalidation, and error handling.' },
    ]

    const query = ref('')
    const debounced = ref('')
    const caseSensitive = ref(false)
    const inputEl = ref(null)

    let timer = null
    watch(query, (v) => {
      clearTimeout(timer)
      timer = setTimeout(() => (debounced.value = v), 250)
    })

    function onKey(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inputEl.value && inputEl.value.focus()
      }
      if (e.key === 'Escape') query.value = ''
    }
    onMounted(() => window.addEventListener('keydown', onKey))
    onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

    const results = computed(() => {
      const q = debounced.value.trim()
      if (!q) return ARTICLES
      const norm = (s) => (caseSensitive.value ? s : s.toLowerCase())
      const Q = norm(q)
      return ARTICLES.filter(
        (a) => norm(a.title).includes(Q) || norm(a.excerpt).includes(Q) || norm(a.date).includes(Q)
      )
    })

    const ESCAPE_HTML_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }
    const escapeHTML = (s) => String(s).replace(/[&<>\"']/g, (m) => ESCAPE_HTML_MAP[m])
    const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

    function highlight(text) {
      const q = debounced.value.trim()
      if (!q) return escapeHTML(text)
      const tokens = q.split(/\s+/).filter(Boolean).map(escapeRegex)
      const pattern = new RegExp(`(${tokens.join('|')})`, caseSensitive.value ? 'g' : 'gi')
      return escapeHTML(text).replace(pattern, '<mark class="mark">$1</mark>')
    }

    function clear() { query.value = '' }

    return { query, caseSensitive, results, highlight, clear, inputEl }
  },
}
