import { useNetworkState } from 'expo-network';

/** True when the phone has no connection. False until that is known. */
export const useIsOffline = () => useNetworkState().isConnected === false;
