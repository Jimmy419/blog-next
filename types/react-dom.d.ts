import "react-dom";

// Next.js provides these form hooks before the installed React 18 typings do.
declare module "react-dom" {
  function useFormStatus(): FormStatus;
  function useFormState<State>(
    action: (state: State, data: FormData) => State | Promise<State>,
    initialState: State
  ): [State, (data: FormData) => void];
}
