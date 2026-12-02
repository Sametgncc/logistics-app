import { Redirect } from 'expo-router';
import { useMode } from '@/stores/mode';
import { useSession } from '@/stores/session';

/** Giriş sonrası açılış: seçili moda (ve sürücü onayına) göre yönlendirir. */
export default function Index() {
  const mode = useMode((s) => s.mode);
  const driverApproved = useSession((s) => !!s.user?.driverApproved);
  if (mode === 'driver' && driverApproved) return <Redirect href="/(driver)" />;
  return <Redirect href="/(customer)" />;
}
