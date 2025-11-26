import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { api, type RoundDetails, type RoundStatus } from '../api/client';
import { Goose } from '../components/Goose';
import { formatCountdown, getSecondsUntil } from '../utils/time';
import styles from './RoundPage.module.css';

export function RoundPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [round, setRound] = useState<RoundDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [myScore, setMyScore] = useState(0);
  const [myTaps, setMyTaps] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const [status, setStatus] = useState<RoundStatus>('cooldown');

  const loadRound = useCallback(async () => {
    if (!id) return;
    try {
      const data = await api.getRound(id);
      setRound(data);
      setMyScore(data.myScore);
      setMyTaps(data.myTaps);
      setStatus(data.status);
    } catch {
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadRound();
  }, [loadRound]);

  useEffect(() => {
    if (!round) return;

    const updateCountdown = () => {
      const now = Date.now();
      const startTime = new Date(round.startAt).getTime();
      const endTime = new Date(round.endAt).getTime();

      if (now >= endTime) {
        setStatus('finished');
        setCountdown(0);
        loadRound();
      } else {
        setStatus(now < startTime ? 'cooldown' : 'active');
        setCountdown(getSecondsUntil(now < startTime ? round.startAt : round.endAt));
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [round, loadRound]);

  const handleTap = async () => {
    if (!id || status !== 'active') return;
    try {
      const result = await api.tap(id);
      setMyScore(result.score);
      setMyTaps(result.taps);
    } catch {
      loadRound();
    }
  };

  if (loading || !round) {
    return (
        <div className={styles.loading}>
          {loading ? 'Загрузка...' : 'Раунд не найден'}
        </div>
    );
  }

  return (
      <div className={styles.container}>
        <header className={styles.header}>
          <Link to="/rounds" className={styles.backLink}>
            К раундам
          </Link>
          <span className={styles.username}>{user?.username}</span>
        </header>

        <main className={styles.main}>
          <div className={styles.gooseContainer}>
            <Goose onClick={handleTap} disabled={status !== 'active'} />
          </div>

          {status === 'cooldown' && (
              <div className={styles.statusSection}>
                <h2 className={`${styles.statusTitle} ${styles.statusCooldown}`}>Cooldown</h2>
                <p className={styles.countdown}>до начала раунда {formatCountdown(countdown)}</p>
              </div>
          )}

          {status === 'active' && (
              <div className={styles.statusSection}>
                <h2 className={`${styles.statusTitle} ${styles.statusActive}`}>Раунд активен!</h2>
                <p className={styles.countdown}>До конца осталось: {formatCountdown(countdown)}</p>
                <p className={styles.myScore}>Мои тапы: {myTaps}</p>
                <p className={styles.myScore}>Мои очки: {myScore}</p>
              </div>
          )}

          {status === 'finished' && (
              <div className={styles.statsSection}>
                <h2 className={`${styles.statusTitle} ${styles.statusFinished}`}>Раунд завершен</h2>
                <hr className={styles.divider} />
                <p className={styles.statLine}>Всего очков: {round.totalScore}</p>
                {round.winner && (
                    <p className={styles.statLine}>
                      Победитель: {round.winner.username} — {round.winner.score}
                    </p>
                )}
                <p className={styles.statLine}>Мои тапы: {myTaps}</p>
                <p className={styles.statLine}>Мои очки: {myScore}</p>
              </div>
          )}
        </main>
      </div>
  );
}
