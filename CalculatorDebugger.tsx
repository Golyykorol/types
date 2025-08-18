import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

export function CalculatorDebugger() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const testSupabaseFunction = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      console.log('🔍 Testing Supabase function...');
      
      const { getSupabaseClient } = await import('../utils/supabase/client');
      const supabase = getSupabaseClient();
      
      if (!supabase) {
        throw new Error('Supabase client not available');
      }

      const { data, error: rpcError } = await supabase.rpc('get_calculator_config_full');
      
      if (rpcError) {
        throw new Error(`RPC Error: ${rpcError.message}`);
      }

      console.log('✅ Supabase function result:', data);
      setResult(data);
      
    } catch (err) {
      console.error('❌ Error testing function:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const testConfigService = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      console.log('🔍 Testing config service...');
      
      const { configService } = await import('../utils/configService');
      const { config, state } = await configService.getConfig();
      
      console.log('✅ Config service result:', { config, state });
      setResult({ config, state });
      
    } catch (err) {
      console.error('❌ Error testing config service:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="max-w-4xl mx-auto m-4">
      <CardHeader>
        <CardTitle>🔧 Calculator Debugger</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-4">
          <Button 
            onClick={testSupabaseFunction}
            disabled={loading}
            variant="outline"
          >
            {loading ? 'Testing...' : 'Test Supabase Function'}
          </Button>
          
          <Button 
            onClick={testConfigService}
            disabled={loading}
            variant="outline"
          >
            {loading ? 'Testing...' : 'Test Config Service'}
          </Button>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded">
            <strong>Error:</strong> {error}
          </div>
        )}

        {result && (
          <div className="bg-gray-100 p-4 rounded">
            <h3 className="font-semibold mb-2">Result:</h3>
            <pre className="text-sm overflow-auto max-h-96">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
