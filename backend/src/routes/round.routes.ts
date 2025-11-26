import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import * as roundService from '../services/round.service.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const roundIdSchema = z.object({
  id: z.string().uuid(),
});

export async function roundRoutes(fastify: FastifyInstance) {
  fastify.get('/api/rounds', { preHandler: [authenticate] }, async (request, reply) => {
    if (!request.user) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    const rounds = await roundService.getActiveAndScheduledRounds();
    return {
      rounds: rounds.map((r) => ({
        id: r.id,
        createdAt: r.createdAt,
        startAt: r.startAt,
        endAt: r.endAt,
        status: roundService.getRoundStatus(r.startAt, r.endAt),
      })),
    };
  });

  fastify.post(
    '/api/rounds',
    { preHandler: [authenticate, requireRole('admin')] },
    async (request, reply) => {
      if (!request.user) {
        return reply.status(401).send({ error: 'Unauthorized' });
      }

      const round = await roundService.createRound();
      return {
        id: round.id,
        createdAt: round.createdAt,
        startAt: round.startAt,
        endAt: round.endAt,
        status: roundService.getRoundStatus(round.startAt, round.endAt),
      };
    }
  );

  fastify.get('/api/rounds/:id', { preHandler: [authenticate] }, async (request, reply) => {
    if (!request.user) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    const parsed = roundIdSchema.safeParse(request.params);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Invalid round ID' });
    }

    const round = await roundService.getRoundWithScores(parsed.data.id, request.user.userId);
    if (!round) {
      return reply.status(404).send({ error: 'Round not found' });
    }

    return { round };
  });

  fastify.post('/api/rounds/:id/tap', { preHandler: [authenticate] }, async (request, reply) => {
    if (!request.user) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    const parsed = roundIdSchema.safeParse(request.params);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Invalid round ID' });
    }

    try {
      const result = await roundService.tap(
        parsed.data.id,
        request.user.userId,
        request.user.role
      );
      return result;
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Round not found') {
          return reply.status(404).send({ error: error.message });
        }
        if (error.message === 'Round is not active') {
          return reply.status(400).send({ error: error.message });
        }
      }
      throw error;
    }
  });
}
