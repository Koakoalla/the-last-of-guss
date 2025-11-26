export type Role = 'admin' | 'survivor' | 'nikita';
export type RoundStatus = 'cooldown' | 'active' | 'finished';

export interface User {
  id: string;
  username: string;
  role: Role;
}

export interface Round {
  id: string;
  createdAt: string;
  startAt: string;
  endAt: string;
  status: RoundStatus;
}

export interface RoundDetails extends Round {
  totalScore: number;
  winner: { username: string; score: number } | null;
  myTaps: number;
  myScore: number;
  scores: Array<{ username: string; taps: number; score: number }>;
}

export interface TapResult {
  taps: number;
  score: number;
}

class ApiClient {
  private async request<T>(url: string, options?: RequestInit): Promise<T> {
    const response = await fetch(url, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    const text = await response.text();
    const data = text ? JSON.parse(text) : {};

    if (!response.ok) {
      throw new Error(data.error || 'Request failed');
    }

    return data;
  }

  async login(username: string, password: string): Promise<User> {
    const data = await this.request<{ user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    return data.user;
  }

  async logout(): Promise<void> {
    await this.request('/api/auth/logout', {
      method: 'POST',
      body: JSON.stringify({})
    });
  }

  async getMe(): Promise<User> {
    const data = await this.request<{ user: User }>('/api/auth/me');
    return data.user;
  }

  async getRounds(): Promise<Round[]> {
    const data = await this.request<{ rounds: Round[] }>('/api/rounds');
    return data.rounds;
  }

  async createRound(): Promise<Round> {
    return this.request<Round>('/api/rounds', {
      method: 'POST',
      body: JSON.stringify({})
    });
  }

  async getRound(id: string): Promise<RoundDetails> {
    const data = await this.request<{ round: RoundDetails }>(`/api/rounds/${id}`);
    return data.round;
  }

  async tap(roundId: string): Promise<TapResult> {
    return this.request<TapResult>(`/api/rounds/${roundId}/tap`, {
      method: 'POST',
      body: JSON.stringify({})
    });
  }
}

export const api = new ApiClient();
