import { useState } from 'react';
import {
  Activity,
  Download,
  Loader2,
  RotateCcw,
  Server,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { Investigation, ServerConfigStatus } from '../types';

interface SettingsPageProps {
  serverStatus: ServerConfigStatus | null;
  investigations: Investigation[];
  onExportWorkspace: () => void;
  onRestoreDemo: () => void;
  onClearUserData: () => void;
}

interface ConnectionTestResult {
  ok: boolean;
  httpStatus: number;
  modelRequested?: string;
  modelReturned?: string;
  baseUrlHost?: string;
  latencyMs?: number;
  totalTokens?: number;
  error?: string;
}

export function SettingsPage({
  serverStatus,
  investigations,
  onExportWorkspace,
  onRestoreDemo,
  onClearUserData,
}: SettingsPageProps) {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<ConnectionTestResult | null>(null);

  const userCount = investigations.filter((i) => !i.isDemo).length;
  const totalDocs = investigations.reduce((s, i) => s + i.documents.length, 0);
  const hasDemo = investigations.some((i) => i.isDemo);

  async function handleTestConnection() {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/config/test', { method: 'POST' });
      const data = (await res.json()) as ConnectionTestResult;
      setTestResult({
        ...data,
        httpStatus: data.httpStatus ?? res.status,
      });
    } catch (err) {
      setTestResult({
        ok: false,
        httpStatus: 0,
        error: err instanceof Error ? err.message : 'Network error calling diagnostic endpoint.',
      });
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="echoes-page-enter mx-auto max-w-4xl space-y-8 pb-16">
      <div>
        <h1 className="font-display text-2xl font-semibold text-white sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-[#9c9cb4]">
          Inspect backend configuration, run a live Fireworks Nexus Auto diagnostic, and manage
          local workspace data.
        </p>
      </div>

      {/* Fireworks Nexus Backend Section */}
      <section className="echoes-glass rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <Server className="mt-0.5 h-5 w-5 text-violet-300" />
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Fireworks Nexus API Connection
              </h2>
              <p className="mt-0.5 text-xs text-[#9595ae]">
                Keys are read strictly from server environment variables and are never printed,
                logged, or returned to the browser.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleTestConnection()}
            disabled={testing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-white/[0.08] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {testing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Testing…
              </>
            ) : (
              <>
                <Activity className="h-3.5 w-3.5 text-cyan-300" />
                Test Connection
              </>
            )}
          </button>
        </div>

        <div className="grid gap-4 border-t border-white/[0.07] pt-5 sm:grid-cols-2">
          <div>
            <p className="text-xs text-[#808098]">FIREWORKS_API_KEY env var</p>
            <p
              className={`mt-1 text-xs font-medium ${
                serverStatus?.envVarPresent ? 'text-emerald-300' : 'text-amber-300'
              }`}
            >
              {serverStatus
                ? serverStatus.envVarPresent
                  ? serverStatus.configured
                    ? 'Present (server-side)'
                    : 'Present (placeholder detected)'
                  : 'Not set in server environment'
                : 'Checking…'}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#808098]">Official Inference Host</p>
            <p className="mt-1 font-mono text-xs text-white">
              {serverStatus?.baseUrlHost || 'api.fireworks.ai'}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#808098]">Router / Model ID</p>
            <p className="mt-1 break-all font-mono text-xs text-cyan-300">
              {serverStatus?.model || 'accounts/fireworks/routers/auto'}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#808098]">Local .env File</p>
            <p className="mt-1 text-xs text-[#c5c5da]">
              {serverStatus
                ? serverStatus.hasDotEnv
                  ? 'Detected in project root'
                  : 'Not present (using runtime env)'
                : 'Checking…'}
            </p>
          </div>
        </div>

        {testResult && (
          <div
            role="status"
            className={`rounded-xl border p-4 text-xs leading-relaxed ${
              testResult.ok
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-100'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-100'
            }`}
          >
            <p className="font-medium">
              {testResult.ok
                ? `Connected — HTTP ${testResult.httpStatus}`
                : `Connection failed — HTTP ${testResult.httpStatus || 'Network'}`}
            </p>
            {testResult.ok ? (
              <p className="mt-1 text-emerald-200/90 tabular-nums">
                Router: <span className="font-mono">{testResult.modelRequested}</span>
                {testResult.modelReturned && testResult.modelReturned !== testResult.modelRequested
                  ? ` → ${testResult.modelReturned}`
                  : ''}
                {typeof testResult.latencyMs === 'number'
                  ? ` · ${(testResult.latencyMs / 1000).toFixed(2)}s`
                  : ''}
                {typeof testResult.totalTokens === 'number'
                  ? ` · ${testResult.totalTokens} tokens`
                  : ''}
              </p>
            ) : (
              <div className="mt-1 space-y-2 text-rose-200/90">
                <p>{testResult.error}</p>
                {testResult.httpStatus === 401 && (
                  <ul className="list-disc space-y-1 pl-4 text-rose-200/85">
                    <li>
                      Confirm you copied an active API key value from Fireworks Console →
                      Settings → API Keys (Fireworks keys normally start with{' '}
                      <span className="font-mono">fw_</span>).
                    </li>
                    <li>
                      Make sure the key was not revoked, expired, or pasted with extra spaces or
                      characters.
                    </li>
                    <li>
                      Update <span className="font-mono">FIREWORKS_API_KEY</span> in AI Studio
                      Secrets, then restart the app so the server loads the new key.
                    </li>
                  </ul>
                )}
              </div>
            )}
          </div>
        )}

        {serverStatus?.envVarPresent &&
          serverStatus.keyFormatChecks &&
          (!serverStatus.keyFormatChecks.hasExpectedFwPrefix ||
            serverStatus.keyFormatChecks.hasInternalWhitespace ||
            serverStatus.keyFormatChecks.hasNonAsciiChars) && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
              <p className="font-medium">API key format warning (no secret value shown)</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-amber-200/90">
                {!serverStatus.keyFormatChecks.hasExpectedFwPrefix && (
                  <li>
                    The configured value does not start with <span className="font-mono">fw_</span>
                    , which standard Fireworks API keys use. Verify you pasted the API key itself
                    rather than a key ID or another provider&apos;s key.
                  </li>
                )}
                {serverStatus.keyFormatChecks.hasInternalWhitespace && (
                  <li>The configured value contains internal spaces or line breaks.</li>
                )}
                {serverStatus.keyFormatChecks.hasNonAsciiChars && (
                  <li>The configured value contains unexpected non-ASCII characters.</li>
                )}
              </ul>
            </div>
          )}

        {!serverStatus?.configured && (
          <div className="rounded-xl border border-white/[0.08] bg-[#0b0b12] p-4 text-xs leading-relaxed text-[#b2b2c8]">
            <p className="font-medium text-white">Required server environment variables</p>
            <pre className="mt-2 overflow-x-auto font-mono text-[11.5px] text-violet-200">
{`FIREWORKS_API_KEY="your-fresh-nexus-key"
FIREWORKS_BASE_URL="https://api.fireworks.ai/inference/v1"
FIREWORKS_MODEL="accounts/fireworks/routers/auto"`}
            </pre>
            <p className="mt-2 text-[#8d8da6]">
              After updating server environment variables or secrets, restart the backend before
              re-running the connection test.
            </p>
          </div>
        )}
      </section>

      {/* Privacy & Data Separation */}
      <section className="echoes-glass rounded-2xl p-6 space-y-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 text-cyan-300" />
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Workspace Data & Separation
            </h2>
            <p className="mt-0.5 text-xs text-[#9595ae]">
              Investigations and uploaded document text are stored locally in your browser.
              Fictional Project Aurora demo records are always labeled and kept separate from your
              own investigations.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 border-y border-white/[0.07] py-4 text-xs">
          <div>
            <p className="text-[#808098]">User investigations</p>
            <p className="mt-1 font-display text-xl font-semibold tabular-nums text-white">
              {userCount}
            </p>
          </div>
          <div>
            <p className="text-[#808098]">Total fragments</p>
            <p className="mt-1 font-display text-xl font-semibold tabular-nums text-white">
              {totalDocs}
            </p>
          </div>
          <div>
            <p className="text-[#808098]">Demo dataset</p>
            <p className="mt-1 font-display text-xl font-semibold text-white">
              {hasDemo ? 'Loaded' : 'Removed'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportWorkspace}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white hover:bg-white/[0.08]"
          >
            <Download className="h-3.5 w-3.5" />
            Export Workspace JSON
          </button>

          {!hasDemo && (
            <button
              type="button"
              onClick={onRestoreDemo}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white hover:bg-white/[0.08]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-violet-300" />
              Restore Project Aurora Demo
            </button>
          )}

          <button
            type="button"
            onClick={onClearUserData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear User Investigations
          </button>
        </div>
      </section>
    </div>
  );
}
