import { useEffect, useRef, useState } from 'react'
import { getDocument, GlobalWorkerOptions, TextLayer } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

GlobalWorkerOptions.workerSrc = workerUrl

function ResumePage({ page, width, total }) {
  const canvas = useRef(null)
  const textContainer = useRef(null)
  const [status, setStatus] = useState('loading')
  const original = page.getViewport({ scale: 1 })

  useEffect(() => {
    const viewport = page.getViewport({ scale: width / original.width })
    const outputScale = Math.min(window.devicePixelRatio || 1, 2)
    const target = canvas.current
    const nextCanvas = document.createElement('canvas')
    const text = document.createElement('div')
    nextCanvas.width = Math.ceil(viewport.width * outputScale)
    nextCanvas.height = Math.ceil(viewport.height * outputScale)
    text.className = 'resume-text-layer'
    text.style.setProperty('--total-scale-factor', String(viewport.scale * page.userUnit))

    let cancelled = false
    let drawing
    let textLayer
    async function renderPage() {
      try {
        drawing = page.render({
          canvas: nextCanvas,
          viewport,
          transform: [outputScale, 0, 0, outputScale, 0, 0],
        })
        await drawing.promise
        if (cancelled) return

        // Keep the last rendered page visible until the replacement pixels are ready.
        target.width = nextCanvas.width
        target.height = nextCanvas.height
        target.getContext('2d').drawImage(nextCanvas, 0, 0)
        textContainer.current.replaceChildren(text)
        setStatus('ready')
      } catch {
        if (!cancelled) setStatus('failed')
        return
      }
      try {
        textLayer = new TextLayer({textContentSource: page.streamTextContent(), container: text, viewport})
        await textLayer.render()
      } catch {
        text.replaceChildren()
      }
    }
    renderPage()
    return () => {
      cancelled = true
      drawing?.cancel()
      textLayer?.cancel()
    }
  }, [page, width, original.width])

  return <figure className="resume-sheet" style={{aspectRatio: original.width / original.height}}
    aria-label={`Resume page ${page.pageNumber} of ${total}`}>
    <canvas ref={canvas} aria-hidden="true"/>
    <div ref={textContainer}/>
    {status !== 'ready' && <p className="resume-page-status" role="status">
      {status === 'loading' ? 'Rendering resume…' : 'This page could not load. Open the PDF to read it.'}
    </p>}
  </figure>
}

export default function ResumePreview({ url }) {
  const region = useRef(null)
  const [width, setWidth] = useState(0)
  const [pages, setPages] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    observer.observe(region.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    let cancelled = false
    let loading
    async function loadPages() {
      try {
        loading = getDocument({ url })
        const document = await loading.promise
        const loadedPages = await Promise.all(Array.from({length: document.numPages},
          (_, index) => document.getPage(index + 1)))
        if (!cancelled) setPages(loadedPages)
      } catch {
        if (!cancelled) setFailed(true)
      }
    }
    loadPages()
    return () => {
      cancelled = true
      void loading?.destroy().catch(() => {})
    }
  }, [url])

  return <section className="resume-preview" ref={region} aria-label="Resume preview" tabIndex={0}>
    {failed ? <p role="status">The preview could not load. Open the PDF to read it.</p> :
      pages && width > 0 ? pages.map(page =>
        <ResumePage key={page.pageNumber} page={page} width={width} total={pages.length}/>) :
        <p role="status">Loading resume…</p>}
  </section>
}
