import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import ReactDOM from "react-dom";
import "./Alert.css";

const AlertContext = createContext({
  showAlert: (_opts) => {},
});

export function AlertProvider({ children }) {
  const [alertState, setAlertState] = useState(null); // { title, message, variant }

  const close = useCallback(() => setAlertState(null), []);

  const showAlert = useCallback((opts) => {
    // opts: { title?: string, message: string, variant?: 'info'|'success'|'warning'|'error' }
    setAlertState({
      title: opts?.title || "",
      message: opts?.message || String(opts || ""),
      variant: opts?.variant || "info",
    });
  }, []);

  const value = useMemo(() => ({ showAlert }), [showAlert]);

  return (
    <AlertContext.Provider value={value}>
      {children}
      {alertState && ReactDOM.createPortal(
        <div className="app-alert-overlay" onClick={close}>
          <div className="app-alert-modal" onClick={(e) => e.stopPropagation()}>
            <div className="app-alert-header">
              <div className={"app-alert-icon " + (alertState.variant || "info")}>
                {alertState.variant === "success" && "✅"}
                {alertState.variant === "error" && "❌"}
                {alertState.variant === "warning" && "⚠️"}
                {(!alertState.variant || alertState.variant === "info") && "ℹ️"}
              </div>
              <div>
                <h3 className="app-alert-title">{alertState.title || (alertState.variant === 'success' ? 'Uspešno' : alertState.variant === 'error' ? 'Greška' : alertState.variant === 'warning' ? 'Upozorenje' : 'Informacija')}</h3>
                {alertState.message && <p className="app-alert-subtitle">{alertState.message}</p>}
              </div>
            </div>
            <div className="app-alert-footer">
              <button className="btn btn-primary" onClick={close}>OK</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </AlertContext.Provider>
  );
}

export function useAlert() {
  return useContext(AlertContext);
}
