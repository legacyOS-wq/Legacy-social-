import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Profile() {
  const { user } = useAuth();
  return <Navigate to={'/u/' + user.username} replace />;
}
