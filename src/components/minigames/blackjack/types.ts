export type Suit = 'S' | 'H' | 'D' | 'C'
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K'

export type BjCard = {
  suit: Suit
  rank: Rank
  id: string
}

export type HandStatus = 'open' | 'stood' | 'bust' | 'bj' | 'doubled'

export type PlayerHand = {
  id: string
  cards: BjCard[]
  bet: number
  status: HandStatus
  fromSplit: boolean
}

export type Phase =
  | 'idle'
  | 'dealing'
  | 'insurance'
  | 'player'
  | 'dealer'
  | 'settle'
  | 'done'

export type SideResult = {
  label: string
  payout: number
  win: number
}

export type RoundResult = {
  mainNet: number
  sideNet: number
  totalNet: number
  messages: string[]
}
