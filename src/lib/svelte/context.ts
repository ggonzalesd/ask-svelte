import { createContext } from 'svelte'
import type { Modals } from './types.js'

export const [getModals, setModals] = createContext<Modals>()
