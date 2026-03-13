import {
  ReactNode,
  createContext,
  useContext,
  useRef,
  useSyncExternalStore,
} from "react";
import { AppAction, appReducer } from "./reducer";
import { AppState, initialAppState } from "./state";

type Listener = () => void;

type AppStore = {
  getState: () => AppState;
  dispatch: (action: AppAction) => void;
  subscribe: (listener: Listener) => () => void;
};

const createAppStore = (initialState: AppState): AppStore => {
  let currentState = initialState;
  const listeners = new Set<Listener>();

  return {
    getState: () => currentState,
    dispatch: (action: AppAction) => {
      currentState = appReducer(currentState, action);
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener: Listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
};

const StoreContext = createContext<AppStore | null>(null);

export const AppStoreProvider = ({ children }: { children: ReactNode }) => {
  const storeRef = useRef<AppStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = createAppStore(initialAppState);
  }
  return <StoreContext.Provider value={storeRef.current}>{children}</StoreContext.Provider>;
};

const useStore = () => {
  const store = useContext(StoreContext);
  if (!store) {
    throw new Error("AppStoreProvider is missing in the tree");
  }
  return store;
};

export const useAppDispatch = () => {
  const store = useStore();
  return store.dispatch;
};

export const useAppSelector = <T,>(selector: (state: AppState) => T) => {
  const store = useStore();
  return useSyncExternalStore(store.subscribe, () => selector(store.getState()));
};
