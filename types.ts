export enum Outcome {
  HOME_WIN = 'HOME_WIN',
  AWAY_WIN = 'AWAY_WIN',
  DRAW = 'DRAW',
  PENDING = 'PENDING',
}

export interface Match {
  id: string;
  homeTeam: string;
  awayTeam: string;
  matchDate: string;
  result: Outcome;
}

export interface Bet {
  id: string;
  predictions: { [matchId: string]: Outcome };
  score: number;
}

export interface User {
  id: string;
  name: string;
  username: string;
  phone: string;
  pixKey: string;
  password: string;
  balance: number;
  bets: Bet[];
  sellerId?: string;
}

export interface Admin {
  id: string;
  name: string;
}

export interface Seller {
  id: string;
  name: string;
  username: string;
  password: string;
  balance: number;
}

export type CurrentUser = 
    | (User & { role: 'user' }) 
    | (Admin & { role: 'admin' }) 
    | (Seller & { role: 'seller' }) 
    | null;

export interface AppConfig {
    adminPercentage: number;
    sellerPercentage: number;
    pointsPerCorrectPrediction: number;
    betFee: number;
}