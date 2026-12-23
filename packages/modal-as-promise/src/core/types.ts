export type ModalCancellationReason =
  | 'user'
  | 'escape'
  | 'backdrop'
  | 'aborted'
  | 'host-destroyed'
  | 'unavailable'

export type ModalResult<Output> =
  | { readonly ok: true; readonly value: Output; readonly reason?: undefined }
  | { readonly ok: false; readonly reason: ModalCancellationReason; readonly value?: undefined }

export interface ModalControls<Output> {
  readonly resolve: (value: Output) => void
  readonly cancel: () => void
}
