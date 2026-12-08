import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <section class="auth-page">
      <div class="container auth-shell">
        <aside class="auth-art">
          <a class="brand-lockup" routerLink="/">
            <span class="brand-mark">B</span><strong>Boutique</strong>
          </a>
          <div class="art-copy">
            <p class="eyebrow">Ravi de vous revoir</p>
            <h1>Les bonnes<br>trouvailles<br><em>vous attendent.</em></h1>
            <p>Retrouvez votre sélection, suivez vos commandes et découvrez ce qui vous correspond.</p>
          </div>
          <div class="art-stamp" aria-hidden="true"><span>BIEN<br>CHOISI</span><b>✳</b></div>
          <p class="art-footnote">Le quotidien, un peu mieux équipé.</p>
        </aside>
        <div class="auth-form-side">
          <div class="auth-form-wrap">
            <a class="back-link" routerLink="/">← Retour à la boutique</a>
            <p class="eyebrow">Votre espace</p>
            <h2>Connexion</h2>
            <p class="form-intro">Connectez-vous pour retrouver votre compte.</p>
            @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
            <form (ngSubmit)="login()">
              <label for="login-email">Adresse e-mail</label>
              <input class="field" id="login-email" [(ngModel)]="email" name="email" type="email"
                autocomplete="email" placeholder="vous@exemple.fr" required>
              <label for="login-password">Mot de passe</label>
              <input class="field" id="login-password" [(ngModel)]="password" name="password" type="password"
                autocomplete="current-password" placeholder="Votre mot de passe" required>
              <button class="primary-button submit-button" type="submit" [disabled]="loading()">
                {{ loading() ? 'Connexion…' : 'Se connecter' }} <span>→</span>
              </button>
            </form>
            <p class="switch-auth">Pas encore de compte ? <a routerLink="/register">Créer un compte</a></p>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .auth-page { min-height: calc(100vh - 72px); display: grid; place-items: center; padding: 38px 0 60px; }
    .auth-shell { display: grid; grid-template-columns: .95fr 1.05fr; max-width: 1000px; min-height: 570px; overflow: hidden; border: 1px solid var(--line); border-radius: 24px; background: white; box-shadow: 0 24px 70px rgba(49,43,32,.1); }
    .auth-art { position: relative; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; min-height: 570px; background: #ece7dc; padding: 30px; }
    .brand-lockup { position: relative; z-index: 1; display: flex; align-items: center; gap: 10px; font-size: 17px; }
    .art-copy { position: relative; z-index: 1; }
    .art-copy .eyebrow { margin-bottom: 12px; }
    .art-copy h1 { margin: 0; font-family: Georgia,serif; font-size: clamp(42px,5vw,58px); line-height: .96; letter-spacing: -.05em; }
    .art-copy h1 em { color: var(--brand); font-weight: inherit; }
    .art-copy > p:last-child { max-width: 330px; color: var(--muted); line-height: 1.6; }
    .art-stamp { position: absolute; right: -44px; bottom: 114px; display: grid; place-items: center; width: 180px; height: 180px; border-radius: 50%; background: #f5af91; color: var(--ink); transform: rotate(12deg); }
    .art-stamp span { position: absolute; left: 36px; top: 60px; font-family: Georgia,serif; font-size: 24px; font-weight: 900; line-height: .9; }
    .art-stamp b { position: absolute; right: 40px; top: 36px; color: white; font-size: 34px; }
    .art-footnote { position: relative; z-index: 1; margin: 0; color: var(--muted); font-size: 12px; }
    .auth-form-side { display: grid; place-items: center; padding: 38px; }
    .auth-form-wrap { width: min(100%, 360px); }
    .back-link { display: inline-block; margin-bottom: 40px; color: var(--muted); font-size: 13px; font-weight: 700; }
    .auth-form-wrap .eyebrow { margin: 0 0 8px; }
    .auth-form-wrap h2 { margin: 0; font-family: Georgia,serif; font-size: 42px; letter-spacing: -.04em; }
    .form-intro { margin: 8px 0 24px; color: var(--muted); }
    form { display: flex; flex-direction: column; gap: 9px; }
    label { margin-top: 8px; font-size: 13px; font-weight: 800; }
    .submit-button { display: flex; align-items: center; justify-content: space-between; width: 100%; margin-top: 13px; }
    .switch-auth { margin-top: 24px; color: var(--muted); text-align: center; font-size: 13px; }
    .switch-auth a { color: var(--brand); font-weight: 900; }
    @media (max-width: 720px) {
      .auth-page { padding: 20px 0 80px; }
      .auth-shell { grid-template-columns: 1fr; min-height: auto; }
      .auth-art { min-height: 220px; padding: 20px; }
      .art-copy { margin-top: 28px; }
      .art-copy h1 { font-size: 38px; }
      .art-copy > p:last-child, .art-stamp, .art-footnote { display: none; }
      .auth-form-side { padding: 28px 20px; }
      .back-link { margin-bottom: 28px; }
    }
  `]
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  email = '';
  password = '';
  loading = signal(false);
  error = signal('');

  login(): void {
    if (this.loading()) return;
    this.error.set('');
    this.loading.set(true);
    this.auth.login(this.email, this.password).subscribe({
      next: () => this.router.navigate(['/']),
      error: () => {
        this.error.set('E-mail ou mot de passe incorrect. Vérifiez vos identifiants.');
        this.loading.set(false);
      }
    });
  }
}

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <section class="auth-page">
      <div class="container auth-shell">
        <aside class="auth-art">
          <a class="brand-lockup" routerLink="/">
            <span class="brand-mark">B</span><strong>Boutique</strong>
          </a>
          <div class="art-copy">
            <p class="eyebrow">Bienvenue ici</p>
            <h1>Faites place<br>aux belles<br><em>découvertes.</em></h1>
            <p>Créez votre espace et gardez toutes vos envies à portée de main.</p>
          </div>
          <div class="art-stamp" aria-hidden="true"><span>VOTRE<br>ESPACE</span><b>✳</b></div>
          <p class="art-footnote">Le quotidien, un peu mieux équipé.</p>
        </aside>
        <div class="auth-form-side">
          <div class="auth-form-wrap">
            <a class="back-link" routerLink="/">← Retour à la boutique</a>
            <p class="eyebrow">On fait connaissance ?</p>
            <h2>Créer un compte</h2>
            <p class="form-intro">Quelques informations et votre espace est prêt.</p>
            @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
            <form (ngSubmit)="register()">
              <label for="register-name">Votre nom</label>
              <input class="field" id="register-name" [(ngModel)]="name" name="name" autocomplete="name"
                placeholder="Prénom et nom" maxlength="100" required>
              <label for="register-email">Adresse e-mail</label>
              <input class="field" id="register-email" [(ngModel)]="email" name="email" type="email"
                autocomplete="email" placeholder="vous@exemple.fr" required>
              <label for="register-password">Mot de passe</label>
              <input class="field" id="register-password" [(ngModel)]="password" name="password"
                type="password" autocomplete="new-password" minlength="8" maxlength="128"
                placeholder="8 caractères minimum" required>
              <button class="primary-button submit-button" type="submit" [disabled]="loading()">
                {{ loading() ? 'Création…' : 'Créer mon compte' }} <span>→</span>
              </button>
            </form>
            <p class="switch-auth">Déjà membre ? <a routerLink="/login">Se connecter</a></p>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .auth-page { min-height: calc(100vh - 72px); display: grid; place-items: center; padding: 38px 0 60px; }
    .auth-shell { display: grid; grid-template-columns: .95fr 1.05fr; max-width: 1000px; min-height: 600px; overflow: hidden; border: 1px solid var(--line); border-radius: 24px; background: white; box-shadow: 0 24px 70px rgba(49,43,32,.1); }
    .auth-art { position: relative; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; min-height: 600px; background: #ece7dc; padding: 30px; }
    .brand-lockup { position: relative; z-index: 1; display: flex; align-items: center; gap: 10px; font-size: 17px; }
    .art-copy { position: relative; z-index: 1; }
    .art-copy .eyebrow { margin-bottom: 12px; }
    .art-copy h1 { margin: 0; font-family: Georgia,serif; font-size: clamp(42px,5vw,58px); line-height: .96; letter-spacing: -.05em; }
    .art-copy h1 em { color: var(--brand); font-weight: inherit; }
    .art-copy > p:last-child { max-width: 330px; color: var(--muted); line-height: 1.6; }
    .art-stamp { position: absolute; right: -44px; bottom: 114px; display: grid; place-items: center; width: 180px; height: 180px; border-radius: 50%; background: #f5af91; color: var(--ink); transform: rotate(12deg); }
    .art-stamp span { position: absolute; left: 36px; top: 60px; font-family: Georgia,serif; font-size: 24px; font-weight: 900; line-height: .9; }
    .art-stamp b { position: absolute; right: 40px; top: 36px; color: white; font-size: 34px; }
    .art-footnote { position: relative; z-index: 1; margin: 0; color: var(--muted); font-size: 12px; }
    .auth-form-side { display: grid; place-items: center; padding: 38px; }
    .auth-form-wrap { width: min(100%, 360px); }
    .back-link { display: inline-block; margin-bottom: 26px; color: var(--muted); font-size: 13px; font-weight: 700; }
    .auth-form-wrap .eyebrow { margin: 0 0 8px; }
    .auth-form-wrap h2 { margin: 0; font-family: Georgia,serif; font-size: 38px; letter-spacing: -.04em; }
    .form-intro { margin: 8px 0 18px; color: var(--muted); }
    form { display: flex; flex-direction: column; gap: 7px; }
    label { margin-top: 6px; font-size: 13px; font-weight: 800; }
    .submit-button { display: flex; align-items: center; justify-content: space-between; width: 100%; margin-top: 12px; }
    .switch-auth { margin-top: 20px; color: var(--muted); text-align: center; font-size: 13px; }
    .switch-auth a { color: var(--brand); font-weight: 900; }
    @media (max-width: 720px) {
      .auth-page { padding: 20px 0 80px; }
      .auth-shell { grid-template-columns: 1fr; min-height: auto; }
      .auth-art { min-height: 220px; padding: 20px; }
      .art-copy { margin-top: 28px; }
      .art-copy h1 { font-size: 38px; }
      .art-copy > p:last-child, .art-stamp, .art-footnote { display: none; }
      .auth-form-side { padding: 28px 20px; }
      .back-link { margin-bottom: 20px; }
    }
  `]
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  name = '';
  email = '';
  password = '';
  loading = signal(false);
  error = signal('');

  register(): void {
    if (this.loading()) return;
    this.error.set('');
    this.loading.set(true);
    this.auth.register(this.name, this.email, this.password).subscribe({
      next: () => this.router.navigate(['/']),
      error: () => {
        this.error.set('Impossible de créer le compte. Vérifiez les informations ou utilisez une autre adresse e-mail.');
        this.loading.set(false);
      }
    });
  }
}
