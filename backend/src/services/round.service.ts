import { prisma } from '../db.js';
import { config } from '../config.js';
import type { Role } from '@prisma/client';

export type RoundStatus = 'cooldown' | 'active' | 'finished';

export function getRoundStatus(startAt: Date, endAt: Date): RoundStatus {
  const now = new Date();
  if (now < startAt) return 'cooldown';
  if (now >= startAt && now < endAt) return 'active';
  return 'finished';
}

export async function createRound() {
  const now = new Date();
  const startAt = new Date(now.getTime() + config.COOLDOWN_DURATION * 1000);
  const endAt = new Date(startAt.getTime() + config.ROUND_DURATION * 1000);

  return prisma.round.create({
    data: { startAt, endAt },
  });
}

export async function getActiveAndScheduledRounds() {
  const now = new Date();
  return prisma.round.findMany({
    where: { endAt: { gt: now } },
    orderBy: { startAt: 'asc' },
  });
}

export async function getAllRounds() {
  return prisma.round.findMany({
    orderBy: { createdAt: 'desc' },
  });
}

export async function getRoundWithScores(roundId: string, userId: string) {
  const round = await prisma.round.findUnique({
    where: { id: roundId },
    include: {
      roundScores: {
        include: { user: { select: { id: true, username: true, role: true } } },
        orderBy: { score: 'desc' },
      },
    },
  });

  if (!round) return null;

  const status = getRoundStatus(round.startAt, round.endAt);

  const scores = round.roundScores.map((rs) => ({
    username: rs.user.username,
    taps: rs.user.role === 'nikita' ? 0 : rs.taps,
    score: rs.user.role === 'nikita' ? 0 : rs.score,
  }));

  const validScores = round.roundScores.filter((rs) => rs.user.role !== 'nikita');
  const winner = status === 'finished' && validScores.length > 0
    ? { username: validScores[0].user.username, score: validScores[0].score }
    : null;

  const myScore = round.roundScores.find((rs) => rs.userId === userId);
  const myRole = myScore?.user.role;

  return {
    id: round.id,
    createdAt: round.createdAt,
    startAt: round.startAt,
    endAt: round.endAt,
    status,
    totalScore: round.totalScore,
    winner,
    myTaps: myRole === 'nikita' ? 0 : (myScore?.taps ?? 0),
    myScore: myRole === 'nikita' ? 0 : (myScore?.score ?? 0),
    scores,
  };
}

function calculateTapScore(currentTaps: number): number {
  const newTapNumber = currentTaps + 1;
  return newTapNumber % 11 === 0 ? 10 : 1;
}

export async function tap(roundId: string, userId: string, userRole: Role) {
  
  return prisma.$transaction(async (tx) => {
    const rounds = await tx.$queryRaw<Array<{ id: string; start_at: Date; end_at: Date }>>`
      SELECT id, "startAt" as start_at, "endAt" as end_at 
      FROM "Round" 
      WHERE id = ${roundId}
      FOR UPDATE
    `;

    if (rounds.length === 0) {
      throw new Error('Round not found');
    }

    const round = rounds[0];
    const now = new Date();
    
    if (now < round.start_at || now >= round.end_at) {
      throw new Error('Round is not active');
    }

    let roundScore = await tx.roundScore.findUnique({
      where: { roundId_userId: { roundId, userId } },
    });

    if (!roundScore) {
      roundScore = await tx.roundScore.create({
        data: { roundId, userId, taps: 0, score: 0 },
      });
    }

    const pointsEarned = calculateTapScore(roundScore.taps);
    const newTaps = roundScore.taps + 1;
    const newScore = roundScore.score + pointsEarned;

    await tx.roundScore.update({
      where: { id: roundScore.id },
      data: { taps: newTaps, score: newScore },
    });

    if (userRole !== 'nikita') {
      await tx.round.update({
        where: { id: roundId },
        data: { totalScore: { increment: pointsEarned } },
      });
    }

    return {
      taps: userRole === 'nikita' ? 0 : newTaps,
      score: userRole === 'nikita' ? 0 : newScore,
    };
  }, {
    isolationLevel: 'Serializable',
  });
}
