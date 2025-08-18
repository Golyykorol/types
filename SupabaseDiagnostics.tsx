import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { getSupabaseConfig } from '../utils/supabase/client';
import { checkSupabaseConfig } from '../utils/env';
import { runDatabaseCheck, runEdgeFunctionsCheck, runStorageCheck } from '../utils/systemDiagnostics';

type State = 'ok' | 'error' | 'checking';

const StatusBadge: React.FC<{ label: string; state: State }> = ({ label, state }) => (
  <div className="flex items-center justify-between py-1">
    <span className="text-sm text-gray-600">{label}</span>
    <Badge variant={state === 'ok' ? 'secondary' : state === 'checking' ? 'outline' : 'destructive'}>
      {state === 'ok' ? 'OK' : state === 'checking' ? 'Проверка…' : 'Ошибка'}
    </Badge>
  </div>
);

const SupabaseDiagnostics: React.FC = () => {
  const [configState, setConfigState] = useState<State>('checking');
  const [dbState, setDbState] = useState<State>('checking');
  const [edgeState, setEdgeState] = useState<State>('checking');
  const [storageState, setStorageState] = useState<State>('checking');
  const [details, setDetails] = useState<{ db?: string; edge?: string; storage?: string }>(() => ({}));
  const [running, setRunning] = useState(false);

  const runAll = async () => {
    setRunning(true);
    setConfigState('checking');
    setDbState('checking');
    setEdgeState('checking');
    setStorageState('checking');
    setDetails({});

    try {
      // 1) Конфиг
      const envConfig = checkSupabaseConfig();
      setConfigState(envConfig.isValid ? 'ok' : 'error');
      // 2) DB
      const db = await runDatabaseCheck();
      setDbState(db.status);
      setDetails(prev => ({ ...prev, db: db.message }));
      // 3) Edge
      const edge = await runEdgeFunctionsCheck();
      setEdgeState(edge.status);
      setDetails(prev => ({ ...prev, edge: edge.message }));
      // 4) Storage
      const storage = await runStorageCheck();
      setStorageState(storage.status);
      setDetails(prev => ({ ...prev, storage: storage.message }));
    } finally {
      setRunning(false);
    }
  };

  useEffect(() => {
    runAll();
  }, []);

  const cfg = getSupabaseConfig();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Системная диагностика</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <StatusBadge label="Конфигурация (env)" state={configState} />
            <StatusBadge label="База данных (requests)" state={dbState} />
            <StatusBadge label="Edge Functions / Health" state={edgeState} />
            <StatusBadge label="Storage (bucket: portfolio)" state={storageState} />
            <Button onClick={runAll} disabled={running} className="mt-2">
              {running ? 'Проверяем…' : 'Проверить снова'}
            </Button>
          </div>
          <div className="text-xs text-gray-600 space-y-2">
            <div>
              <div className="font-medium">Config</div>
              <div>URL: {cfg.url || '—'}</div>
            </div>
            {details.db && (
              <div>
                <div className="font-medium">DB</div>
                <div>{details.db}</div>
              </div>
            )}
            {details.edge && (
              <div>
                <div className="font-medium">Edge</div>
                <div>{details.edge}</div>
              </div>
            )}
            {details.storage && (
              <div>
                <div className="font-medium">Storage</div>
                <div>{details.storage}</div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SupabaseDiagnostics;