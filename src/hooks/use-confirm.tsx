import { useState, useCallback, type ReactNode } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";

export function useConfirm() {
  const [state, setState] = useState<{
    title: string;
    message: string;
    resolve: (value: boolean) => void;
  } | null>(null);

  const confirm = useCallback((title: string, message: string): Promise<boolean> => {
    return new Promise((resolve) => {
      setState({ title, message, resolve });
    });
  }, []);

  const handleConfirm = useCallback(() => {
    state?.resolve(true);
    setState(null);
  }, [state]);

  const handleCancel = useCallback(() => {
    state?.resolve(false);
    setState(null);
  }, [state]);

  const ConfirmDialogComponent = useCallback(
    () =>
      state ? (
        <ConfirmDialog
          open={true}
          onOpenChange={(open) => {
            if (!open) {
              state.resolve(false);
              setState(null);
            }
          }}
          title={state.title}
          message={state.message}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
        />
      ) : null,
    [state, handleConfirm, handleCancel],
  );

  return { confirm, ConfirmDialog: ConfirmDialogComponent as () => ReactNode | null };
}
