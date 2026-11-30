export type ID = string

export interface BibleCharacter {
  id: ID
  name: string
  role: string
  arc: string
  appearance: string
  personality: string
  voice: string
  relations: string
  notes: string
  color: string
}

export interface BibleLocation {
  id: ID
  name: string
  era: string
  mood: string
  description: string
  rules: string
  color: string
}

export interface BibleLore {
  id: ID
  title: string
  category: string
  text: string
}

export interface CharacterRef {
  id: ID
  name: string
  style: string
  palette: string
  silhouette: string
  traits: string
  pose: string
  notes: string
  image?: string
}

export interface SceneRef {
  id: ID
  code: string
  title: string
  act: string
  description: string
  camera: string
  lighting: string
  mood: string
  complexity: 'Простая' | 'Средняя' | 'Сложная' | 'Эпик'
  refs: string[]
}

export interface ExampleItem {
  id: ID
  title: string
  kind: '2D' | '3D' | 'Моушн' | 'Принципы'
  technique: string
  source: string
  note: string
}

export interface Generation {
  id: ID
  prompt: string
  model: string
  style: string
  ratio: string
  createdAt: number
  status: 'done' | 'demo'
  comment: string
}

export interface ProState {
  plan: 'month' | 'lifetime'
  activatedAt: number
  expiresAt: number | null
}

export interface KieKey {
  key: string
  savedAt: number
}
