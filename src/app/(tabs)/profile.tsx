import { useBloc, useBlocState } from '@/core/bloc/react';
import { AuthBloc } from '@/features/auth/presentation/blocs/AuthBloc';
import { ProfileScreen } from '@/features/profile/presentation/screens/ProfileScreen';

export default function ProfileRoute() {
  const auth = useBloc(AuthBloc);
  const { user } = useBlocState(auth);

  if (!user) return null;

  return <ProfileScreen user={user} />;
}
