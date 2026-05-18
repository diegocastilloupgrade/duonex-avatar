import { Component, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LiveavatarService, LiveAvatarSessionResponse } from '../services/liveavatar.service';
import { Room } from 'livekit-client';

@Component({
  selector: 'app-avatar-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './avatar-page.component.html',
  styleUrls: ['./avatar-page.component.scss']
})
export class AvatarPageComponent implements AfterViewInit {
  @ViewChild('videoEl') videoRef!: ElementRef<HTMLVideoElement>;

  userForm: FormGroup;
  quizForm: FormGroup;

  resultadoSimulado: string | null = null;

  sessionData: LiveAvatarSessionResponse | null = null;
  isConnecting = false;
  room: Room | null = null;

  debugRaw: any = null;

  videoElement?: HTMLVideoElement;

  constructor(
    private fb: FormBuilder,
    private liveavatarService: LiveavatarService
  ) {
    this.userForm = this.fb.group({
      nombre: ['', Validators.required],
      edad: [null, [Validators.required, Validators.min(0)]],
      sexo: ['M', Validators.required]
    });

    this.quizForm = this.fb.group({
      questions: this.fb.array([
        this.fb.group({
          text: ['', Validators.required],
          interpretation: ['', Validators.required]
        })
      ])
    });
  }

  get questions(): FormArray {
    return this.quizForm.get('questions') as FormArray;
  }

  addQuestion(): void {
    this.questions.push(
      this.fb.group({
        text: ['', Validators.required],
        interpretation: ['', Validators.required]
      })
    );
  }

  removeQuestion(index: number): void {
    if (this.questions.length > 1) {
      this.questions.removeAt(index);
    }
  }

  get canStart(): boolean {
    return this.userForm.valid && this.quizForm.valid && !this.isConnecting && !this.room;
  }

  async onStart(): Promise<void> {
    if (!this.canStart) return;
    this.isConnecting = true;

    const userContext = this.userForm.value;
    const quiz = {
      questions: this.questions.value.map((q: any) => ({
        text: q.text,
        interpretation: q.interpretation
      }))
    };

    this.liveavatarService.createSession(userContext, quiz).subscribe({
      next: async (data) => {
        this.sessionData = data;
        await this.connectToRoom();
        this.isConnecting = false;
      },
      error: (err) => {
        console.error('Error creating session', err);
        this.isConnecting = false;
      }
    });
  }

  async connectToRoom(): Promise<void> {
    if (!this.sessionData) return;

    const { livekitUrl, livekitToken } = this.sessionData;

    const room = new Room();
    this.room = room;

    room.on('trackSubscribed', (track: any) => {
      if (track.kind === 'video' && this.videoElement) {
        track.attach(this.videoElement);
      }
    });

    await room.connect(livekitUrl, livekitToken);
    console.log('Conectado a la sala LiveKit');
  }

  async onStop(): Promise<void> {
    // 1) Parar sesión en LiveAvatar (si tenemos sessionId)
    if (this.sessionData?.sessionId) {
      this.liveavatarService.stopSession(this.sessionData.sessionId).subscribe({
        next: () => console.log('Sesión LiveAvatar parada'),
        error: (err) => console.error('Error parando sesión LiveAvatar', err)
      });
    }

    // 2) Desconectar de la room LiveKit
    if (this.room) {
      try {
        await this.room.disconnect();
      } catch (e) {
        console.error('Error desconectando de LiveKit', e);
      }
      this.room = null;
    }

    // 3) Limpiar vídeo
    if (this.videoElement) {
      this.videoElement.srcObject = null;
    }
  }

  onVideoElementInit(video: HTMLVideoElement) {
    this.videoElement = video;
  }

  ngAfterViewInit(): void {
    if (this.videoRef) {
      this.onVideoElementInit(this.videoRef.nativeElement);
    }
  }
}
