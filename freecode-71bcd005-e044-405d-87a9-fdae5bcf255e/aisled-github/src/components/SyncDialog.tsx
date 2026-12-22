import { useId, useState, type FormEvent } from "react";
import { Cloud, RefreshCw } from "lucide-react";
import { Dialog } from "./Dialogs";
import { useI18n } from "../lib/i18n";
import { syncErrorText, syncStatusText, type ConnectOutcome, type SyncView } from "../lib/sync";

export interface WebdavFields {
  url: string;
  username: string;
  password: string;
}

export interface S3Fields {
  endpoint: string;
  region: string;
  bucket: string;
  key: string;
  accessKeyId: string;
  secretAccessKey: string;
}

export type ConnectRequest =
  | { provider: "webdav"; config: WebdavFields }
  | { provider: "s3"; config: S3Fields };

export type ConnectResult = { ok: true; outcome: ConnectOutcome } | { ok: false; code: string };

interface SyncDialogProps {
  view: SyncView;
  onConnect: (request: ConnectRequest) => Promise<ConnectResult>;
  onSyncNow: () => Promise<void>;
  onReconnect: () => Promise<boolean>;
  onDisconnect: () => Promise<void>;
  onClose: () => void;
}

type Busy = null | "connect" | "sync" | "reconnect" | "disconnect";

const EMPTY_WEBDAV: WebdavFields = { url: "", username: "", password: "" };
const DEFAULT_S3: S3Fields = {
  endpoint: "",
  region: "auto",
  bucket: "",
  key: "aisled/aisled.zip",
  accessKeyId: "",
  secretAccessKey: "",
};

/** One labelled input for the setup form. */
function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  autoComplete,
  inputMode,
  autoFocus,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "password" | "url";
  placeholder?: string;
  autoComplete?: string;
  inputMode?: "url" | "text";
  autoFocus?: boolean;
}) {
  return (
    <label className="form-field">
      <span className="form-field__label">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete ?? "off"}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        inputMode={inputMode}
        data-autofocus={autoFocus ? "" : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export function SyncDialog({
  view,
  onConnect,
  onSyncNow,
  onReconnect,
  onDisconnect,
  onClose,
}: SyncDialogProps) {
  const { tr } = useI18n();
  const providerLabelId = useId();
  const [provider, setProvider] = useState<"webdav" | "s3">("webdav");
  const [webdav, setWebdav] = useState<WebdavFields>(EMPTY_WEBDAV);
  const [s3, setS3] = useState<S3Fields>(DEFAULT_S3);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);
  const [busy, setBusy] = useState<Busy>(null);

  const statusInfo = syncStatusText(view);
  const statusText = tr(statusInfo.en, statusInfo.de);

  function showError(code: string) {
    const text = syncErrorText(code);
    setError(tr(text.en, text.de));
  }

  async function handleConnect(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError(null);
    setNotice(null);

    const request: ConnectRequest =
      provider === "webdav"
        ? {
            provider: "webdav",
            config: { url: webdav.url.trim(), username: webdav.username.trim(), password: webdav.password },
          }
        : {
            provider: "s3",
            config: {
              endpoint: s3.endpoint.trim(),
              region: s3.region.trim() || "auto",
              bucket: s3.bucket.trim(),
              key: s3.key.trim(),
              accessKeyId: s3.accessKeyId.trim(),
              secretAccessKey: s3.secretAccessKey,
            },
          };

    const missing =
      provider === "webdav"
        ? !webdav.url.trim() || !webdav.username.trim() || !webdav.password
        : !s3.endpoint.trim() ||
          !s3.bucket.trim() ||
          !s3.key.trim() ||
          !s3.accessKeyId.trim() ||
          !s3.secretAccessKey;
    if (missing) {
      setError(tr("Please fill in every field.", "Bitte fülle alle Felder aus."));
      return;
    }

    setBusy("connect");
    try {
      const result = await onConnect(request);
      if (!result.ok) {
        showError(result.code);
        return;
      }
      // Clear the credentials from the form once the connection is stored.
      setWebdav(EMPTY_WEBDAV);
      setS3(DEFAULT_S3);
      setNotice(
        result.outcome === "merged"
          ? tr(
              "Connected. The lists already in your storage were merged with this device.",
              "Verbunden. Die bereits in deinem Speicher vorhandenen Listen wurden mit diesem Gerät zusammengeführt.",
            )
          : tr(
              "Connected. This device's lists are now in your storage.",
              "Verbunden. Die Listen dieses Geräts liegen jetzt in deinem Speicher.",
            ),
      );
    } catch {
      showError("GENERIC");
    } finally {
      setBusy(null);
    }
  }

  async function handleSyncNow() {
    if (busy) return;
    setError(null);
    setNotice(null);
    setBusy("sync");
    try {
      await onSyncNow();
    } catch {
      showError("GENERIC");
    } finally {
      setBusy(null);
    }
  }

  async function handleReconnect() {
    if (busy) return;
    setError(null);
    setNotice(null);
    setBusy("reconnect");
    try {
      const ok = await onReconnect();
      if (ok) {
        setNotice(tr("Reconnected.", "Erneut verbunden."));
      } else {
        setError(
          tr(
            "Still no access. Disconnect and connect again with fresh login details.",
            "Weiterhin kein Zugriff. Trenne die Verbindung und verbinde erneut mit neuen Zugangsdaten.",
          ),
        );
      }
    } catch {
      showError("GENERIC");
    } finally {
      setBusy(null);
    }
  }

  async function handleDisconnect() {
    if (busy) return;
    setBusy("disconnect");
    try {
      await onDisconnect();
      setConfirmDisconnect(false);
      setNotice(null);
      setError(null);
      setWebdav(EMPTY_WEBDAV);
      setS3(DEFAULT_S3);
    } catch {
      showError("GENERIC");
    } finally {
      setBusy(null);
    }
  }

  const errorLine = error ? (
    <p className="form-error" role="alert">
      {error}
    </p>
  ) : null;
  const noticeLine = notice ? (
    <p className="sync-notice" role="status">
      {notice}
    </p>
  ) : null;

  const description = view.connected
    ? tr(
        "Your stores, lists and items are kept in step through this storage. Aisled syncs automatically whenever something changes and when the app comes back to the foreground.",
        "Deine Läden, Listen und Artikel werden über diesen Speicher auf demselben Stand gehalten. Aisled gleicht automatisch ab, sobald sich etwas ändert und wenn die App wieder in den Vordergrund kommt.",
      )
    : tr(
        "Keep your stores, lists and items in step on all your devices. Sync runs through storage you choose — Nextcloud or any WebDAV server, or an S3-compatible bucket — with no Aisled server in between.",
        "Halte deine Läden, Listen und Artikel auf allen Geräten auf demselben Stand. Der Abgleich läuft über einen Speicher, den du wählst – Nextcloud oder ein beliebiger WebDAV-Server oder ein S3-kompatibler Bucket – ohne Aisled-Server dazwischen.",
      );

  return (
    <Dialog title={tr("Cloud sync", "Cloud-Sync")} description={description} onClose={onClose}>
      {!view.available ? (
        <p className="form-hint">
          {tr(
            "Cloud sync can't start in this browser. Private windows and blocked site data can prevent it. Your lists stay on this device as usual.",
            "Cloud-Sync kann in diesem Browser nicht starten. Private Fenster und blockierte Websitedaten können das verhindern. Deine Listen bleiben wie gewohnt auf diesem Gerät.",
          )}
        </p>
      ) : !view.ready ? (
        <p className="form-hint" role="status">
          {tr("Starting…", "Wird gestartet…")}
        </p>
      ) : view.connected ? (
        <div className="dialog-form">
          <div className="sync-destination">
            <span className="sync-destination__icon" aria-hidden="true">
              <Cloud size={20} />
            </span>
            <span className="sync-destination__text">
              <span className="sync-destination__label">
                {view.label ?? tr("Your storage", "Dein Speicher")}
              </span>
              <span className={`sync-pill sync-pill--${view.status.severity}`}>{statusText}</span>
            </span>
          </div>

          {noticeLine}
          {errorLine}
          {view.needsReconnect ? (
            <p className="form-error" role="alert">
              {(() => {
                const text = syncErrorText(view.errorCode ?? "AUTH_EXPIRED");
                return tr(text.en, text.de);
              })()}
            </p>
          ) : view.errorCode && view.status.severity !== "ok" ? (
            <p className="form-hint" role="status">
              {(() => {
                const text = syncErrorText(view.errorCode);
                return tr(text.en, text.de);
              })()}
            </p>
          ) : null}

          {confirmDisconnect ? (
            <div className="sync-confirm" role="group" aria-label={tr("Disconnect cloud sync", "Cloud-Sync trennen")}>
              <p className="form-hint">
                {tr(
                  "Disconnect cloud sync on this device? Your lists stay on this device, and the synced copy stays in your storage.",
                  "Cloud-Sync auf diesem Gerät trennen? Deine Listen bleiben auf diesem Gerät, und die synchronisierte Kopie bleibt in deinem Speicher.",
                )}
              </p>
              <div className="dialog__actions dialog__actions--end">
                <button
                  type="button"
                  className="button button--danger"
                  disabled={busy !== null}
                  onClick={handleDisconnect}
                >
                  {tr("Yes, disconnect", "Ja, trennen")}
                </button>
                <button
                  type="button"
                  className="button button--ghost"
                  disabled={busy !== null}
                  onClick={() => setConfirmDisconnect(false)}
                >
                  {tr("Keep connected", "Verbunden bleiben")}
                </button>
              </div>
            </div>
          ) : (
            <div className="dialog__actions dialog__actions--end">
              {view.needsReconnect ? (
                <button
                  type="button"
                  className="button button--primary"
                  disabled={busy !== null}
                  onClick={handleReconnect}
                >
                  <RefreshCw size={18} aria-hidden="true" />
                  {busy === "reconnect" ? tr("Reconnecting…", "Verbindet neu…") : tr("Reconnect", "Neu verbinden")}
                </button>
              ) : null}
              <button
                type="button"
                className="button button--soft"
                disabled={busy !== null || view.needsReconnect}
                onClick={handleSyncNow}
              >
                <RefreshCw size={18} aria-hidden="true" />
                {busy === "sync" ? tr("Syncing…", "Synchronisiert…") : tr("Sync now", "Jetzt abgleichen")}
              </button>
              <button
                type="button"
                className="button button--ghost"
                disabled={busy !== null}
                onClick={() => {
                  setError(null);
                  setNotice(null);
                  setConfirmDisconnect(true);
                }}
              >
                {tr("Disconnect", "Verbindung trennen")}
              </button>
            </div>
          )}
        </div>
      ) : (
        <form className="dialog-form" onSubmit={handleConnect} noValidate>
          <div className="form-field">
            <span id={providerLabelId} className="form-field__label">
              {tr("Storage type", "Speicherart")}
            </span>
            <div className="sync-providers" role="radiogroup" aria-labelledby={providerLabelId}>
              <button
                type="button"
                role="radio"
                aria-checked={provider === "webdav"}
                className={`sync-provider${provider === "webdav" ? " is-active" : ""}`}
                onClick={() => {
                  setProvider("webdav");
                  setError(null);
                }}
              >
                WebDAV
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={provider === "s3"}
                className={`sync-provider${provider === "s3" ? " is-active" : ""}`}
                onClick={() => {
                  setProvider("s3");
                  setError(null);
                }}
              >
                S3
              </button>
            </div>
          </div>

          {provider === "webdav" ? (
            <>
              <Field
                label={tr("File address (URL)", "Dateiadresse (URL)")}
                type="url"
                inputMode="url"
                value={webdav.url}
                placeholder="https://cloud.example.com/remote.php/dav/files/you/aisled/aisled.zip"
                autoFocus
                onChange={(url) => setWebdav((current) => ({ ...current, url }))}
              />
              <Field
                label={tr("Username", "Benutzername")}
                value={webdav.username}
                placeholder="you"
                onChange={(username) => setWebdav((current) => ({ ...current, username }))}
              />
              <Field
                label={tr("App password", "App-Passwort")}
                type="password"
                autoComplete="off"
                value={webdav.password}
                onChange={(password) => setWebdav((current) => ({ ...current, password }))}
              />
              <p className="form-hint">
                {tr(
                  "Nextcloud, ownCloud or any WebDAV server. Enter the full address of the sync file, ending in a file name of your choice. Use an app password rather than your login password. The same address and login on every device keeps them in step.",
                  "Nextcloud, ownCloud oder ein beliebiger WebDAV-Server. Gib die vollständige Adresse der Sync-Datei an, endend auf einen Dateinamen deiner Wahl. Verwende ein App-Passwort statt deines Anmelde-Passworts. Dieselbe Adresse und derselbe Zugang auf jedem Gerät hält sie auf demselben Stand.",
                )}
              </p>
            </>
          ) : (
            <>
              <Field
                label={tr("Endpoint", "Endpunkt")}
                type="url"
                inputMode="url"
                value={s3.endpoint}
                placeholder="https://s3.eu-central-1.amazonaws.com"
                autoFocus
                onChange={(endpoint) => setS3((current) => ({ ...current, endpoint }))}
              />
              <div className="form-row">
                <div className="form-field form-field--grow">
                  <Field
                    label={tr("Region", "Region")}
                    value={s3.region}
                    placeholder="auto"
                    onChange={(region) => setS3((current) => ({ ...current, region }))}
                  />
                </div>
                <div className="form-field form-field--grow">
                  <Field
                    label={tr("Bucket", "Bucket")}
                    value={s3.bucket}
                    placeholder="my-aisled"
                    onChange={(bucket) => setS3((current) => ({ ...current, bucket }))}
                  />
                </div>
              </div>
              <Field
                label={tr("File key", "Dateischlüssel")}
                value={s3.key}
                placeholder="aisled/aisled.zip"
                onChange={(key) => setS3((current) => ({ ...current, key }))}
              />
              <Field
                label={tr("Access key ID", "Access-Key-ID")}
                value={s3.accessKeyId}
                onChange={(accessKeyId) => setS3((current) => ({ ...current, accessKeyId }))}
              />
              <Field
                label={tr("Secret access key", "Secret Access Key")}
                type="password"
                autoComplete="off"
                value={s3.secretAccessKey}
                onChange={(secretAccessKey) => setS3((current) => ({ ...current, secretAccessKey }))}
              />
              <p className="form-hint">
                {tr(
                  "Amazon S3, Cloudflare R2, Backblaze B2 or MinIO. Use “auto” as the region for R2. The bucket must allow requests from the browser (CORS: GET, PUT, HEAD and the ETag header).",
                  "Amazon S3, Cloudflare R2, Backblaze B2 oder MinIO. Verwende „auto“ als Region für R2. Der Bucket muss Anfragen aus dem Browser erlauben (CORS: GET, PUT, HEAD und der ETag-Header).",
                )}
              </p>
            </>
          )}

          <p className="form-hint">
            {tr(
              "The sync file is not encrypted. Anyone who can open it in your storage can read your lists; the login itself stays on this device.",
              "Die Sync-Datei ist nicht verschlüsselt. Wer sie in deinem Speicher öffnen kann, kann deine Listen lesen; der Zugang selbst bleibt auf diesem Gerät.",
            )}
          </p>

          {errorLine}

          <div className="dialog__actions dialog__actions--end">
            <button type="submit" className="button button--primary" disabled={busy !== null}>
              <Cloud size={18} aria-hidden="true" />
              {busy === "connect" ? tr("Connecting…", "Verbindet…") : tr("Connect", "Verbinden")}
            </button>
            <button type="button" className="button button--ghost" onClick={onClose}>
              {tr("Cancel", "Abbrechen")}
            </button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
