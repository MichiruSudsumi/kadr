import { useEffect, useState } from 'react'
import { AccessProvider } from '@/lib/store'
import { Nav, Footer, type Page } from '@/components/Nav'
import { PricingModal } from '@/components/PricingModal'
import { Home } from '@/pages/Home'
import { WorldBible } from '@/pages/WorldBible'
import { Characters } from '@/pages/Characters'
import { Scenes } from '@/pages/Scenes'
import { Examples } from '@/pages/Examples'
import { Generate } from '@/pages/Generate'
import { Library } from '@/pages/Library'

const VALID: Page[] = ['home', 'world', 'characters', 'scenes', 'examples', 'generate', 'library']

function pageFromHash(): Page {
  const h = window.location.hash.replace('#/', '').replace('#', '') as Page
  return VALID.includes(h) ? h : 'home'
}

export default function App() {
  const [page, setPage] = useState<Page>(() => pageFromHash())
  const [pricingOpen, setPricingOpen] = useState(false)

  useEffect(() => {
    const onHash = () => setPage(pageFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const navigate = (p: Page) => {
    window.location.hash = p === 'home' ? '/' : `/${p}`
    setPage(p)
    window.scrollTo({ top: 0 })
  }

  const openPricing = () => setPricingOpen(true)

  return (
    <AccessProvider>
      <div className="flex min-h-100dvh flex-col">
        <Nav page={page} onNavigate={navigate} onOpenPricing={openPricing} />
        <main className="flex-1">
          {page === 'home' && <Home onNavigate={navigate} onOpenPricing={openPricing} />}
          {page === 'world' && <WorldBible />}
          {page === 'characters' && <Characters />}
          {page === 'scenes' && <Scenes />}
          {page === 'examples' && <Examples />}
          {page === 'generate' && <Generate onOpenPricing={openPricing} />}
          {page === 'library' && <Library onOpenPricing={openPricing} />}
        </main>
        <Footer onNavigate={navigate} />
      </div>
      <PricingModal open={pricingOpen} onOpenChange={setPricingOpen} />
    </AccessProvider>
  )
}
