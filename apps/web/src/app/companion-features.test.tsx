import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultAuthClient } from '../features/auth/auth-client';
import {
  CompanionClient,
  defaultCompanionClient,
} from '../features/companion/companion-client';
import { defaultEvidenceClient } from '../features/companion/evidence-client';
import { defaultGamificationClient } from '../features/gamification/gamification-client';
import { defaultSprint4Client } from '../features/resources-surveys-recovery/sprint4-client';
import { defaultStudentContextClient } from '../features/student/student-context-client';
import { App } from './App';

// jsdom no puede dibujar imágenes: la reducción de la foto se sustituye.
vi.mock('../features/companion/prepare-image', () => ({
  prepareImage: vi.fn().mockResolvedValue('data:image/jpeg;base64,/9j/4AAQ'),
}));

const STUDENT_ID = '00000000-0000-4000-8000-000000000004';

async function click(element: Element) {
  await act(async () => {
    fireEvent.click(element);
  });
}

async function enterAsStudent() {
  render(<App />);
  await click(screen.getByRole('button', { name: /entrar como student/i }));
}

beforeEach(() => {
  defaultAuthClient.resetAccounts();
  defaultStudentContextClient.reset();
  defaultGamificationClient.reset();
  defaultSprint4Client.reset();
  defaultCompanionClient.reset();
  defaultEvidenceClient.reset();
});

afterEach(cleanup);

describe('cómo me siento hoy', () => {
  it('registra la respuesta y ofrece apoyo si el ánimo es bajo', async () => {
    await enterAsStudent();

    await click(screen.getByRole('button', { name: /^mal$/i }));

    expect(screen.getByText(/registraste: mal/i)).toBeInTheDocument();
    expect(screen.getByText(/bienestar universitario/i)).toBeInTheDocument();
    expect(defaultCompanionClient.getState(STUDENT_ID).feelings[0]?.mood).toBe(
      2,
    );
  });

  it('permite no responder sin guardar ningún ánimo', async () => {
    await enterAsStudent();

    await click(screen.getByRole('button', { name: /prefiero no responder/i }));

    expect(screen.getByText(/preferiste no responder/i)).toBeInTheDocument();
    expect(
      defaultCompanionClient.getState(STUDENT_ID).feelings[0]?.mood,
    ).toBeNull();
  });

  it('desaparece y borra el historial al desactivarlo en el perfil', async () => {
    await enterAsStudent();
    await click(screen.getByRole('button', { name: /^bien$/i }));

    await click(screen.getByRole('button', { name: /^perfil$/i }));
    await click(screen.getByLabelText(/preguntarme cómo me siento/i));
    await click(
      screen.getByRole('button', { name: /guardar cambios de perfil/i }),
    );

    expect(screen.queryByText(/cómo te sientes/i)).not.toBeInTheDocument();
    expect(defaultCompanionClient.getState(STUDENT_ID).feelings).toEqual([]);
  });
});

describe('foto como evidencia', () => {
  it('se añade, se borra y desaparece al retirar el consentimiento', async () => {
    await enterAsStudent();
    await click(
      screen.getByRole('button', { name: /explorar misiones de la semana/i }),
    );
    await click(
      screen.getByRole('button', {
        name: /ver detalle: diseña dos bloques de estudio/i,
      }),
    );
    const add = async () => {
      await act(async () => {
        fireEvent.change(screen.getByLabelText(/añadir foto/i), {
          target: {
            files: [new File(['x'], 'foto.jpg', { type: 'image/jpeg' })],
          },
        });
      });
    };

    await add();
    expect(screen.getByRole('img', { name: /evidencia 1/i })).toBeVisible();
    await click(screen.getByRole('button', { name: /borrar foto 1/i }));
    expect(screen.queryByRole('img', { name: /evidencia 1/i })).toBeNull();

    await add();
    expect(defaultEvidenceClient.list(STUDENT_ID)).toHaveLength(1);
    await click(screen.getByRole('button', { name: /^perfil$/i }));
    await click(
      screen.getByRole('button', { name: /retirar consentimiento/i }),
    );
    expect(defaultEvidenceClient.list(STUDENT_ID)).toEqual([]);
  });
});

describe('check-in semanal', () => {
  it('no deja enviar hasta responder lo obligatorio', async () => {
    await enterAsStudent();
    await click(
      screen.getByRole('button', { name: /responder check-in semanal/i }),
    );
    const send = screen.getByRole('button', { name: /enviar respuestas/i });
    expect(send).toBeDisabled();

    const scales = screen
      .getAllByRole('group')
      .filter((group) => group.querySelector('input[type="radio"]'));
    expect(scales).toHaveLength(3);
    for (const scale of scales) {
      await click(within(scale).getByLabelText('3'));
    }

    expect(send).toBeEnabled();
  });
});

describe('acompañamiento con servidor', () => {
  it('envía los cambios y no los escribe en el dispositivo', () => {
    const client = new CompanionClient();
    const save = vi.fn();
    window.localStorage.clear();
    client.connect('u1', { points: 40 }, save);

    client.recordFeeling('u1', 4);

    expect(save).toHaveBeenCalledWith(expect.objectContaining({ points: 40 }));
    expect(window.localStorage.getItem('vivu:companion:u1')).toBeNull();
  });
});
