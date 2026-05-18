import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserContext } from '../models/user-context';
import { Quiz } from '../models/quiz';

export interface LiveAvatarSessionResponse {
  sessionId: string;
  livekitUrl: string;
  livekitToken: string;
}


@Injectable({
  providedIn: 'root'
})
export class LiveavatarService {

  private apiBase = 'http://localhost:4000/api';

  constructor(private http: HttpClient) {}

  createSession(userContext: UserContext, quiz: Quiz): Observable<LiveAvatarSessionResponse> {
    return this.http.post<LiveAvatarSessionResponse>(`${this.apiBase}/liveavatar/session`, {
      userContext,
      quiz
    });
  }

  stopSession(sessionId: string): Observable<{ ok: boolean }> {
    return this.http.post<{ ok: boolean }>(`${this.apiBase}/liveavatar/session/stop`, {
      sessionId
    });
  }
}

