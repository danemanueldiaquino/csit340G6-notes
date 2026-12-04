
import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import NoteCard from './NoteCard.jsx'
import Info from './Info.jsx'

const API_URL = import.meta.env.VITE_API_URL

function Notes({ name }) {
  const titleRef = useRef(null)

  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [form, setForm] = useState(() => {
    const saved = localStorage.getItem('draft')

    return saved
      ? JSON.parse(saved)
      : { title: '', body: '' }
  })

  const [search, setSearch] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadNotes() {
      try {
        const res = await fetch(API_URL + '/notes')

        if (!res.ok) {
          throw new Error('The server answered ' + res.status)
        }

        const data = await res.json()

        if (!ignore) setNotes(data)
      } catch (err) {
        if (!ignore) setError(err.message)
      }

      if (!ignore) setLoading(false)
    }

    loadNotes()

    return () => {
      ignore = true
    }
  }, [])

  useEffect(() => {
    const id = setTimeout(() => {
      localStorage.setItem('draft', JSON.stringify(form))
    }, 1000)

    return () => clearTimeout(id)
  }, [form])

  function handleChange(e) {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()

    const title = form.title.trim()
    const body = form.body.trim()

    if (!title || !body) {
      return
    }

    try {
      const res = await fetch(API_URL + '/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, body }),
      })

      if (!res.ok) {
        throw new Error('The server answered ' + res.status)
      }

      const newNote = await res.json()

      setNotes((prev) => [...prev, newNote])

      setForm({
        title: '',
        body: '',
      })

      titleRef.current.focus()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = useCallback(async (id) => {
    try {
      const res = await fetch(API_URL + '/notes/' + id, {
        method: 'DELETE',
      })

      if (!res.ok) {
        throw new Error('The server answered ' + res.status)
      }

      setNotes((prev) => prev.filter((note) => note.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }, [])

  const filteredNotes = useMemo(() => {
    return notes.filter((note) =>
      note.title.toLowerCase().includes(search.toLowerCase())
    )
  }, [notes, search])

  return (
    <div className="m-3 grid min-h-[calc(100vh-1.5rem)] grid-cols-1 overflow-hidden rounded-xl border border-[#e6e0de] bg-[#f5f5f5] text-[#222222] lg:grid-cols-[320px_1fr]">
      <aside className="flex min-h-[520px] flex-col bg-white px-6 py-6 shadow-[0_2px_4px_0_rgba(0,0,0,0.2),0_25px_50px_0_rgba(0,0,0,0.1)] lg:sticky lg:top-3 lg:h-[calc(100vh-1.5rem)] lg:min-h-0">
        <h1 className="mb-5 text-5xl font-extralight leading-none text-[#b83f45]">
          notes
        </h1>

        <div className="grid gap-4">
          <div>
            <p className="mb-2 text-[10px] font-normal tracking-[0.18em] text-[#949494]">
              SEARCH
            </p>

            <input
              type="search"
              placeholder="Search by title"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full border border-[#e6e6e6] px-3 text-sm outline-none placeholder:text-black/40 placeholder:italic focus:border-[#cf7d7d]"
            />
          </div>

          <form className="grid gap-2" onSubmit={handleSubmit}>
            <p className="text-[10px] font-normal tracking-[0.18em] text-[#949494]">
              NEW NOTE
            </p>

            <input
              ref={titleRef}
              name="title"
              type="text"
              placeholder="Title"
              value={form.title}
              onChange={handleChange}
              className="h-10 w-full border border-[#e6e6e6] px-3 text-sm outline-none placeholder:text-black/40 placeholder:italic focus:border-[#cf7d7d]"
            />

            <textarea
              name="body"
              placeholder="Write your note"
              value={form.body}
              onChange={handleChange}
              className="h-[90px] w-full resize-none border border-[#e6e6e6] px-3 py-2 text-sm outline-none placeholder:text-black/40 placeholder:italic focus:border-[#cf7d7d]"
            />

            <button
              type="submit"
              className="h-[38px] cursor-pointer bg-[#b83f45] text-[13px] font-normal text-white hover:bg-[#a33439]"
            >
              Add note
            </button>
          </form>
        </div>

        <Info name={name} />
      </aside>

      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-9 lg:py-8">
        <h2 className="mb-4 text-2xl">All notes</h2>

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredNotes.map((note) => (
            <NoteCard
              key={note.id}
              id={note.id}
              title={note.title}
              body={note.body}
              onDelete={handleDelete}
            />
          ))}
        </ul>

        {loading && (
          <p className="text-lg text-[#949494]">
            Loading notes...
          </p>
        )}

        {error && (
          <p className="text-lg text-[#b83f45]">
            {error}
          </p>
        )}

        {!loading && !error && filteredNotes.length === 0 && (
          <p className="text-lg text-[#949494]">
            No notes found
          </p>
        )}
      </main>
    </div>
  )
}

export default Notes
