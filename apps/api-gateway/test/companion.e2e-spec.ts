import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { DEFAULT_GATEWAY_SEED_PASSWORD } from '../src/auth/gateway-auth.service';

const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

describe('Acompañamiento: estado propio y evidencia (E2E)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  const http = () => request(app.getHttpServer());

  async function token(email: string): Promise<string> {
    const res = await http()
      .post('/api/v1/auth/login')
      .send({ email, password: DEFAULT_GATEWAY_SEED_PASSWORD })
      .expect(200);
    return `Bearer ${res.body.accessToken as string}`;
  }

  async function consent(auth: string, wellbeing: boolean): Promise<void> {
    await http()
      .post('/api/v1/me/consent')
      .set('Authorization', auth)
      .send({ allowOptionalWellbeingContext: wellbeing })
      .expect(200);
  }

  const feelings = [{ date: '2026-12-23', mood: 'bien' }];

  it('descarta el estado de ánimo si no se autorizó el bienestar opcional', async () => {
    const auth = await token('est.activo@vivu.local');
    await consent(auth, false);
    const res = await http()
      .put('/api/v1/me/companion')
      .set('Authorization', auth)
      .send({ state: { points: 5, feelings } })
      .expect(200);
    expect(res.body.state).toEqual({ points: 5, feelings: [] });
  });

  it('guarda, devuelve y borra la evidencia al retirar el consentimiento', async () => {
    const auth = await token('est.activo@vivu.local');
    await consent(auth, true);
    await http()
      .put('/api/v1/me/companion')
      .set('Authorization', auth)
      .send({ state: { feelings } })
      .expect(200);
    const added = await http()
      .post('/api/v1/me/evidence')
      .set('Authorization', auth)
      .send({ missionCode: 'MIS-PLAN-01', dataUrl: PIXEL })
      .expect(201);
    await http()
      .get(`/api/v1/me/evidence/${added.body.evidenceId as string}`)
      .set('Authorization', auth)
      .expect(200);

    await http()
      .post('/api/v1/me/consent/withdraw')
      .set('Authorization', auth)
      .expect(200);
    await http()
      .get('/api/v1/me/evidence')
      .set('Authorization', auth)
      .expect(403);

    await consent(auth, true);
    const after = await http()
      .get('/api/v1/me/evidence')
      .set('Authorization', auth)
      .expect(200);
    expect(after.body).toEqual([]);
    const state = await http()
      .get('/api/v1/me/companion')
      .set('Authorization', auth)
      .expect(200);
    expect(state.body.state).toBeNull();
  });

  it('rechaza archivos que no son imágenes y a otros roles', async () => {
    const auth = await token('est.activo@vivu.local');
    await consent(auth, true);
    await http()
      .post('/api/v1/me/evidence')
      .set('Authorization', auth)
      .send({
        missionCode: 'MIS-PLAN-01',
        dataUrl: 'data:image/png;base64,aG9sYSBtdW5kbw==',
      })
      .expect(400);
    const admin = await token('admin.piloto@vivu.local');
    await http()
      .get('/api/v1/me/evidence')
      .set('Authorization', admin)
      .expect(403);
  });
});
