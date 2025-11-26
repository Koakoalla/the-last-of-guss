import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { api, type Round } from '../api/client';
import { formatDateTime } from '../utils/time';
import styles from './RoundsPage.module.css';

const statusLabels: Record<string, string> = {
  cooldown: 'Cooldown',
  active: 'Активен',
  finished: 'Завершён',
};

const statusStyles: Record<string, string> = {
  cooldown: styles.statusCooldown,
  active: styles.statusActive,
  finished: styles.statusFinished,
};

export function RoundsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [rounds, setRounds] = useState<Round[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const loadRounds = async () => {
    try {
      const data = await api.getRounds();
      setRounds(data);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRounds();
    const interval = setInterval(loadRounds, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleCreateRound = async () => {
    setCreating(true);
    try {
      const round = await api.createRound();
      navigate(`/rounds/${round.id}`);
    } catch {
    } finally {
      setCreating(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (loading) {
    return <div className={styles.loading}>Загрузка...</div>;
  }

  return (
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>Список РАУНДОВ</h1>
          <div className={styles.userInfo}>
            <span>{user?.username}</span>
            <button onClick={handleLogout} className={styles.logoutBtn}>
              Выйти
            </button>
          </div>
        </header>

        <main className={styles.main}>
          {user?.role === 'admin' && (
              <button
                  onClick={handleCreateRound}
                  className={styles.createBtn}
                  disabled={creating}
              >
                {creating ? 'Создание...' : 'Создать раунд'}
              </button>
          )}

          <div className={styles.roundsList}>
            {rounds.length === 0 ? (
                <p className={styles.empty}>Нет раундов</p>
            ) : (
                rounds.map((round) => (
                    <div key={round.id} className={styles.roundCard}>
                      <Link to={`/rounds/${round.id}`} className={styles.roundLink}>
                        ● Round ID: {round.id}
                      </Link>
                      <div className={styles.roundInfo}>
                        <p>Start: {formatDateTime(round.startAt)}</p>
                        <p>End: {formatDateTime(round.endAt)}</p>
                      </div>
                      <hr className={styles.divider} />
                      <div className={`${styles.status} ${statusStyles[round.status]}`}>
                        Статус: {statusLabels[round.status]}
                      </div>
                    </div>
                ))
            )}
          </div>
        </main>
      </div>
  );
}
