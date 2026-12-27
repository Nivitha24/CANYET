import { useMemo, useState } from 'react'
import {
  Search, Bell, ChevronRight, Home, Compass,
  BookOpen, Bookmark, Network, Users, PenLine, Settings,
  ArrowRight, Clock3, Sparkles, Send, Languages, LibraryBig, Quote,
  MoreHorizontal, PanelRightClose, PanelRightOpen
} from 'lucide-react'
import './App.css'
import { askMentor, type MentorMessage } from './services/mentor'
import { buildPassage } from './services/retrieval'
import { uploadPDF, type PDFUploadResponse } from './services/pdf'
type Book = {
  id: number
  title: string
  author: string
  category: string
  description: string
  color: string
  accent: string
  progress?: number
  chapters: string[]
}

const books: Book[] = [
  {
    id: 1, title: 'The Psychology of Money', author: 'Morgan Housel',
    category: 'Psychology & Finance',
    description: 'Timeless lessons on wealth, greed, happiness and the way people think about money.',
    color: '#263b50', accent: '#d6b48c', progress: 38,
    chapters: ['Introduction', 'No One Is Crazy', 'Luck & Risk', 'Never Enough']
  },
  {
    id: 2, title: 'Atomic Habits', author: 'James Clear',
    category: 'Personal Development',
    description: 'An evidence-based approach to building good habits and breaking bad ones.',
    color: '#dce4d5', accent: '#304b37', progress: 64,
    chapters: ['The Fundamentals', 'How Habits Shape Identity', 'The Four Laws']
  },
  {
    id: 3, title: 'Deep Work', author: 'Cal Newport',
    category: 'Productivity',
    description: 'Rules for focused success in a distracted world.',
    color: '#e8d9bd', accent: '#453c32',
    chapters: ['Deep Work Is Valuable', 'The Rules', 'Work Deeply']
  },
  {
    id: 4, title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman',
    category: 'Psychology',
    description: 'An exploration of the two systems that drive the way we think.',
    color: '#d9dce8', accent: '#343d61',
    chapters: ['The Characters of the Story', 'Attention and Effort', 'The Lazy Controller']
  },
  {
    id: 5, title: 'The Alchemist', author: 'Paulo Coelho',
    category: 'Literature',
    description: 'A journey about dreams, purpose and discovering the world.',
    color: '#e6d3aa', accent: '#795a2b',
    chapters: ['The Beginning', 'The Journey', 'The Treasure']
  },
  {
    id: 6, title: 'Introduction to AI', author: 'CANYET Learning',
    category: 'Technology',
    description: 'An introductory journey through artificial intelligence and intelligent systems.',
    color: '#c9e1e6', accent: '#255267',
    chapters: ['What is AI?', 'Machine Learning', 'Neural Networks']
  },
]

const sampleText = [
  'We all make decisions based on our personal experiences. Those experiences may be tiny compared with what happens in the world, but they shape the way we think about money, risk, opportunity and happiness.',
  'A person who grew up in poverty thinks about risk and reward differently from someone who grew up wealthy. A person who experienced a financial crisis may approach an investment differently from someone who has only seen a growing market.',
  'Nobody is crazy. People make financial decisions based on the information they have, their own experiences, and the mental models they have developed over time.',
]

function BookCover({ book, large = false }: { book: Book; large?: boolean }) {
  return (
    <div className={`book-cover ${large ? 'book-cover-large' : ''}`} style={{
      background: book.color, color: book.accent
    }}>
      <div className="cover-top">CANYET EDITIONS</div>
      <div className="cover-decoration">✳</div>
      <div className="cover-title">{book.title}</div>
      <div className="cover-author">{book.author}</div>
      <div className="cover-bottom">A READING JOURNEY</div>
    </div>
  )
}

function App() {
  const [page, setPage] = useState<'home' | 'explore' | 'library' | 'reader' | 'knowledge' | 'community' | 'publish'>('home')
  const [selectedBook, setSelectedBook] = useState<Book>(books[0])
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [chapter, setChapter] = useState(0)
  const [assistantOpen, setAssistantOpen] = useState(true)
  const [prompt, setPrompt] = useState('')
  const [bookmarked, setBookmarked] = useState(false)
  const [messages, setMessages] = useState<MentorMessage[]>([])
  const [loading, setLoading] = useState(false)
  const [mentorError, setMentorError] = useState('')
  const [uploadedPDF, setUploadedPDF] = useState<PDFUploadResponse | null>(null)
  const [pdfLoading, setPdfLoading] = useState(false)
  const [pdfError, setPdfError] = useState('')


  // The open PDF, or null when reading a sample book
  const [activePDF, setActivePDF] = useState<PDFUploadResponse | null>(null)

  const resetChat = () => { setMessages([]); setMentorError(''); setPrompt(''); setChapter(0) }

  const openPDF = (pdf: PDFUploadResponse) => {
    resetChat()
    setActivePDF(pdf)
    setAssistantOpen(true)
    setPage('reader')
  }

  const filteredBooks = useMemo(() => books.filter(book =>
    (category === 'All' || book.category.toLowerCase().includes(category.toLowerCase())) &&
    `${book.title} ${book.author} ${book.category}`.toLowerCase().includes(query.toLowerCase())
  ), [category, query])

  const openBook = (book: Book) => {
    resetChat()
    setActivePDF(null)
    setSelectedBook(book)
    setPage('reader')
  }


  const sendMessage = async (text?: string) => {
    const question = (text ?? prompt).trim()
    if (!question || loading) return

    const updatedMessages: MentorMessage[] = [
      ...messages,
      { role: 'user', content: question }
    ]

    setMessages(updatedMessages)
    setPrompt('')
    setLoading(true)
    setMentorError('')

    try {
      const result = await askMentor({
        book_title: activePDF ? activePDF.filename : selectedBook.title,
        chapter_title: activePDF ? `Page ${chapter + 1} is open` : selectedBook.chapters[chapter],
        passage: activePDF
          ? buildPassage(activePDF.pages, question, chapter + 1)
          : sampleText.join('\n\n'),
        question,
        history: messages.slice(-8).map(m => ({ ...m, content: m.content.slice(0, 4000) }))
      })

      setMessages(current => [
        ...current,
        { role: 'assistant', content: result.answer }
      ])
   }  catch (error) {
  setPrompt(question);
  setMentorError(
    error instanceof Error ? error.message : 'Unable to contact CANYET Mentor.'
  )
} finally {
      setLoading(false)
    }
  }

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'explore', label: 'Explore books', icon: Compass },
    { id: 'library', label: 'My library', icon: LibraryBig },
    { id: 'knowledge', label: 'Knowledge graph', icon: Network },
    { id: 'community', label: 'Community', icon: Users },
  ] as const

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand" onClick={() => setPage('home')}>
          <div className="brand-mark">C</div>
          <span>CANYET<span className="brand-dot">.</span></span>
        </button>

        <div className="side-section-label">WORKSPACE</div>
        <nav className="side-nav">
          {navItems.map(item => {
            const Icon = item.icon
            return (
              <button key={item.id}
                className={`nav-item ${page === item.id ? 'active' : ''}`}
                onClick={() => setPage(item.id)}>
                <Icon size={18} strokeWidth={1.8}/>
                <span>{item.label}</span>
                {item.id === 'knowledge' && <span className="nav-new">NEW</span>}
              </button>
            )
          })}
        </nav>

        <div className="side-divider"/>
        <div className="side-section-label">YOUR SPACE</div>
        <button className="nav-item" onClick={() => setPage('library')}>
          <Bookmark size={18}/> Saved passages
        </button>
        <button className="nav-item" onClick={() => setPage('publish')}>
          <PenLine size={18}/> Publish a book
        </button>

        <div className="sidebar-bottom">
          <div className="mentor-card">
            <div className="mentor-icon"><Sparkles size={17}/></div>
            <strong>Your AI reading mentor</strong>
            <p>Understand ideas. Connect knowledge.</p>
            <button onClick={() => openBook(books[0])}>Start exploring <ArrowRight size={14}/></button>
          </div>
          <div className="profile-row">
            <div className="avatar">A</div>
            <div className="profile-info"><strong>Reader account</strong><span>Personal library</span></div>
            <Settings size={17} className="muted-icon"/>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span><ChevronRight size={14}/>
            <strong>{page === 'reader' ? (activePDF?.filename ?? selectedBook.title) : page === 'home' ? 'Home' : page.charAt(0).toUpperCase() + page.slice(1)}</strong>
          </div>
          <div className="top-actions">
            <div className="search-box">
              <Search size={16}/>
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search books, authors, ideas..."/>
              <kbd>⌘ K</kbd>
            </div>
            <button className="icon-button" aria-label="Notifications"><Bell size={18}/></button>
            <div className="avatar small-avatar">A</div>
          </div>
        </header>

        {page !== 'reader' ? (
          <div className="page-content">
            <section className="welcome-row">
              <div>
                <div className="eyebrow"><span className="eyebrow-line"/> YOUR SPACE TO GROW</div>
                <h1>{page === 'home' ? <>A library of ideas.<br/><em>A world of connections.</em></> : page === 'explore' ? <>Explore the world<br/><em>of knowledge.</em></> : page === 'library' ? <>Your personal<br/><em>reading space.</em></> : page === 'knowledge' ? <>Connect what<br/><em>you discover.</em></> : page === 'community' ? <>Knowledge grows<br/><em>when shared.</em></> : <>Share your ideas.<br/><em>Publish your work.</em></>}</h1>
                <p className="welcome-copy">Discover books, understand new perspectives and connect with readers who share your curiosity.</p>
              </div>
              <div className="welcome-art">
                <div className="art-orbit orbit-one"/>
                <div className="art-orbit orbit-two"/>
                <div className="art-book"><BookOpen size={62} strokeWidth={1}/></div>
                <div className="art-node node-one"><Network size={18}/></div>
                <div className="art-node node-two"><Sparkles size={17}/></div>
                <div className="art-node node-three"><Users size={17}/></div>
              </div>
            </section>

            {page === 'library' && (
  <section className="pdf-library-section">
    <div className="section-heading">
      <div>
        <div className="eyebrow">YOUR DOCUMENT COLLECTION</div>
        <h2>My PDF Library</h2>
      </div>
      <span className="category-label">PERSONAL WORKSPACE</span>
    </div>

    <label className="pdf-upload-zone">
      <div className="pdf-upload-icon">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="1.5">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <path d="M14 2v6h6M12 18v-6m-3 3 3-3 3 3"/>
        </svg>
      </div>

      <h3>Bring your knowledge together</h3>
      <p>
        Upload your study materials, research papers and documents.
        Your personal learning space starts here.
      </p>

      <span className="primary-button">
        {pdfLoading ? 'Uploading your document...' : 'Browse PDF files'}
      </span>

      <input
        type="file"
        accept=".pdf,application/pdf"
        hidden
        disabled={pdfLoading}
        onChange={async (e) => {
          const file = e.target.files?.[0]
          if (!file) return

          setPdfLoading(true)
          setPdfError('')
          setUploadedPDF(null)

          try {
            const result = await uploadPDF(file)
            setUploadedPDF(result)
          } catch (error) {
            setPdfError(
              error instanceof Error ? error.message : 'PDF upload failed.'
            )
          } finally {
            setPdfLoading(false)
            e.target.value = ''
          }
        }}
      />

      <div className="pdf-upload-info">
        Supported format: PDF
      </div>
    </label>

    {pdfError && <p className="mentor-error">{pdfError}</p>}

    {uploadedPDF && (
      <div className="pdf-document-card">
        <div className="pdf-document-icon">
          PDF
        </div>
        <div>
          <h3>{uploadedPDF.filename}</h3>
          <p>
            {uploadedPDF.total_pages} pages · Ready for questions
          </p>
        </div>
        <button className="primary-button" onClick={() => openPDF(uploadedPDF)}>Read and ask <ArrowRight size={16}/></button>
      </div>
    )}
  </section>
)}
            <div className="quick-stats">
              <div><BookOpen size={17}/><span><strong>06</strong> curated books</span></div>
              <div><Bookmark size={17}/><span><strong>01</strong> reading journey</span></div>
              <div><Network size={17}/><span><strong>01</strong> connected idea</span></div>
            </div>

            <section className="section-block">
              <div className="section-heading">
                <div><div className="eyebrow">PICK UP WHERE YOU LEFT OFF</div><h2>Continue reading</h2></div>
                <button className="text-link" onClick={() => setPage('library')}>My library <ArrowRight size={15}/></button>
              </div>
              <div className="continue-card">
                <BookCover book={books[0]}/>
                <div className="continue-details">
                  <span className="category-label">PSYCHOLOGY & FINANCE</span>
                  <h3>{books[0].title}</h3>
                  <p className="author-line">by {books[0].author}</p>
                  <p className="continue-description">Continue exploring how people think about money, decisions and the world around them.</p>
                  <div className="progress-label"><span>Reading progress</span><strong>38%</strong></div>
                  <div className="progress-track"><div style={{width:'38%'}}/></div>
                  <button className="primary-button" onClick={() => openBook(books[0])}>Continue reading <ArrowRight size={16}/></button>
                </div>
                <div className="continue-meta"><Clock3 size={14}/> Last opened recently</div>
              </div>
            </section>

            <section className="section-block">
              <div className="section-heading">
                <div><div className="eyebrow">CURATED FOR CURIOUS MINDS</div><h2>Explore the shelves</h2></div>
                <button className="text-link" onClick={() => setPage('explore')}>View all books <ArrowRight size={15}/></button>
              </div>
              <div className="category-tabs">
                {['All','Psychology','Technology','Productivity','Literature'].map(cat =>
                  <button key={cat} className={category === cat ? 'selected' : ''} onClick={() => setCategory(cat)}>{cat}</button>
                )}
              </div>
              <div className="book-grid">
                {filteredBooks.map(book => (
                  <button className="book-card" key={book.id} onClick={() => openBook(book)}>
                    <div className="book-card-cover"><BookCover book={book}/><span className="book-card-open"><ArrowRight size={16}/></span></div>
                    <strong>{book.title}</strong>
                    <span>{book.author}</span>
                    <small>{book.category}</small>
                  </button>
                ))}
                {filteredBooks.length === 0 && <div className="empty-state">No books match your search.</div>}
              </div>
            </section>

            <section className="community-banner">
              <div className="community-symbol"><Users size={27}/></div>
              <div><div className="eyebrow">READ TOGETHER</div><h2>Good ideas deserve good conversations.</h2><p>Find people exploring the same books, exchange perspectives and grow together.</p></div>
              <button className="secondary-button" onClick={() => setPage('community')}>Explore community <ArrowRight size={15}/></button>
            </section>
          </div>
        ) : (
          <div className="reader-layout">
            {activePDF ? (<>
            <aside className="reader-outline">
              <button className="back-library" onClick={() => setPage('library')}><ChevronRight size={15} className="back-chevron"/> Back to library</button>
              <div className="outline-title">{activePDF.filename}</div>
              <div className="outline-label">PAGES</div>
              {activePDF.pages.map((p,i) => (
                <button key={p.page} className={`chapter-item ${chapter === i ? 'current' : ''}`} onClick={() => setChapter(i)}>
                  <span>{String(p.page).padStart(2,'0')}</span>Page {p.page}
                </button>
              ))}
            </aside>
            <article className="reading-canvas">
              <div className="reading-toolbar"><span>PAGE {chapter+1} / {activePDF.total_pages}</span></div>
              <div className="book-page">
                <p className="book-paragraph" style={{ whiteSpace: 'pre-wrap' }}>
                  {activePDF.pages[chapter]?.text.trim() || 'No readable text on this page. It may be a scanned image.'}
                </p>
              </div>
              <div className="reader-footer">
                <button onClick={() => setChapter(chapter-1)} disabled={chapter===0}>Previous page</button>
                <span>Extracted text</span>
                <button onClick={() => setChapter(chapter+1)} disabled={chapter===activePDF.total_pages-1}>Next page <ArrowRight size={14}/></button>
              </div>
            </article>
            </>) : (<>
            <aside className="reader-outline">
              <button className="back-library" onClick={() => setPage('home')}><ChevronRight size={15} className="back-chevron"/> Back to library</button>
              <div className="outline-book"><BookCover book={selectedBook}/></div>
              <div className="outline-title">{selectedBook.title}</div>
              <div className="outline-author">{selectedBook.author}</div>
              <div className="outline-label">CONTENTS</div>
              {selectedBook.chapters.map((c,i) => (
                <button key={c} className={`chapter-item ${chapter === i ? 'current' : ''}`} onClick={() => setChapter(i)}>
                  <span>{String(i+1).padStart(2,'0')}</span>{c}
                </button>
              ))}
              <div className="outline-bottom"><Bookmark size={15}/> My bookmarks</div>
            </aside>

            <article className="reading-canvas">
              <div className="reading-toolbar">
                <span>CHAPTER {chapter+1} / {selectedBook.chapters.length}</span>
                <div>
                  <button className="icon-button" onClick={() => setBookmarked(!bookmarked)} title="Bookmark"><Bookmark size={17} fill={bookmarked ? 'currentColor' : 'none'}/></button>
                  <button className="icon-button" title="Reading options"><MoreHorizontal size={19}/></button>
                </div>
              </div>
              <div className="book-page">
                <div className="page-category">{selectedBook.category.toUpperCase()}</div>
                <h1>{selectedBook.chapters[chapter]}</h1>
                <div className="chapter-rule"/>
                <p className="chapter-intro">Ideas become powerful when we take the time to understand them.</p>
                {sampleText.map((paragraph,i) => <p className="book-paragraph" key={i}>{paragraph}</p>)}
                <blockquote>
                  <Quote size={20}/>
                  <p>The way we see the world is shaped by the experiences we bring to it.</p>
                </blockquote>
                <p className="book-paragraph">{sampleText[1]}</p>
                <div className="page-number">— {chapter+1} —</div>
              </div>
              <div className="reader-footer">
                <button onClick={() => setChapter(Math.max(0,chapter-1))} disabled={chapter===0}>Previous chapter</button>
                <span>Reading preview · Sample text</span>
                <button onClick={() => setChapter(Math.min(selectedBook.chapters.length-1,chapter+1))} disabled={chapter===selectedBook.chapters.length-1}>Next chapter <ArrowRight size={14}/></button>
              </div>
            </article>

            </>)}

            {assistantOpen ? (
              <aside className="ai-panel">
                <div className="ai-header">
                  <div className="ai-heading-icon"><Sparkles size={17}/></div>
                  <div><strong>CANYET Mentor</strong><span>Your reading companion</span></div>
                  <button className="icon-button" onClick={() => setAssistantOpen(false)}><PanelRightClose size={17}/></button>
                </div>
                <div className="ai-context"><BookOpen size={14}/><span>Reading: {activePDF?.filename ?? selectedBook.title}</span></div>
                
                <div className="ai-conversation">
                  {messages.length === 0 ? (
                    <>
                      <div className="mentor-welcome">
                        <div className="mentor-avatar"><Sparkles size={18}/></div>
                        <strong>Let's explore this together.</strong>
                        <p>Ask about a concept, request an analogy or understand this chapter in another language.</p>
                      </div>
                      <div className="suggestion-label">TRY ASKING</div>
                      {[
                        'Explain this chapter simply',
                        'Give me a real-world analogy',
                        'Explain in Tamil',
                        'What are the key ideas?'
                      ].map(s => (
                        <button className="suggestion" key={s}
                          onClick={() => sendMessage(s)} disabled={loading}>
                          {s}<ArrowRight size={14}/>
                        </button>
                      ))}
                    </>
                  ) : (
                    <div className="chat-messages">
                      {messages.map((message, index) => (
                        <div key={index}
                          className={`chat-message ${message.role}`}>
                          <strong>{message.role === 'user' ? 'You' : 'CANYET Mentor'}</strong>
                          <p>{message.content}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {loading && (
                    <div className="mentor-loading">
                      <Sparkles size={15}/> CANYET is thinking...
                    </div>
                  )}

                  {mentorError && (
                    <div className="mentor-error">
                      {mentorError}
                      <button onClick={() => sendMessage()}>Retry</button>
                    </div>
                  )}
                </div>

                <div className="ai-input-area">
                  <textarea value={prompt}
      onChange={e => setPrompt(e.target.value)}
      onKeyDown={e => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault()
          void sendMessage()
        }
      }}
      placeholder="Ask your reading mentor..." rows={3}/>
                  <div className="ai-input-bottom"><span><Languages size={14}/> Sarvam AI · Language-aware</span><button disabled={!prompt.trim() || loading} onClick={() => void sendMessage()} title="Send message"><Send size={16}/></button></div>
                </div>
              </aside>
            ) : (
              <button className="show-assistant" onClick={() => setAssistantOpen(true)}><PanelRightOpen size={17}/> Open AI mentor</button>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

export default App
